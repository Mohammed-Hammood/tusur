import type { CrackTarget, Encryption, GroupKey, ZipEntry } from "../types";
import { CHAR_GROUPS } from "../constants";

// Minimal ZIP reader focused on password recovery: the central directory, each
// local file header, and the encryption parameters (ZipCrypto header, or
// WinZip-AES salt + verifier). Operates on an in-memory Uint8Array; no network.

const EOCD_SIG = 0x06054b50;
const CEN_SIG = 0x02014b50;

export interface ParsedZip {
    bytes: Uint8Array;
    entries: ZipEntry[];
}

const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number) =>
    (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

function findEOCD(b: Uint8Array): number {
    const min = Math.max(0, b.length - (22 + 0xffff));
    for (let i = b.length - 22; i >= min; i--) if (u32(b, i) === EOCD_SIG) return i;
    return -1;
}

function parseAesExtra(
    b: Uint8Array,
    start: number,
    len: number,
): { strength: 1 | 2 | 3; method: number } | null {
    let p = start;
    const end = start + len;
    while (p + 4 <= end) {
        const id = u16(b, p);
        const size = u16(b, p + 2);
        if (id === 0x9901 && size >= 7) {
            return { strength: b[p + 8] as 1 | 2 | 3, method: u16(b, p + 9) };
        }
        p += 4 + size;
    }
    return null;
}

export function parseZip(bytes: Uint8Array): ParsedZip {
    const eocd = findEOCD(bytes);
    if (eocd < 0) throw new Error("not_a_zip");

    const count = u16(bytes, eocd + 10);
    const cdOffset = u32(bytes, eocd + 16);
    if (cdOffset === 0xffffffff || count === 0xffff) throw new Error("zip64_unsupported");

    const entries: ZipEntry[] = [];
    let p = cdOffset;

    for (let i = 0; i < count; i++) {
        if (u32(bytes, p) !== CEN_SIG) break;

        const flags = u16(bytes, p + 8);
        let method = u16(bytes, p + 10);
        const modTime = u16(bytes, p + 12);
        const crc32 = u32(bytes, p + 16);
        const compressedSize = u32(bytes, p + 20);
        const uncompressedSize = u32(bytes, p + 24);
        const fnLen = u16(bytes, p + 28);
        const extraLen = u16(bytes, p + 30);
        const commentLen = u16(bytes, p + 32);
        const localOffset = u32(bytes, p + 42);

        const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + fnLen));
        const encrypted = (flags & 0x0001) !== 0;
        let encryption: Encryption = encrypted ? "zipcrypto" : "none";
        let aesStrength: 1 | 2 | 3 | undefined;

        if (method === 99) {
            const aes = parseAesExtra(bytes, p + 46 + fnLen, extraLen);
            if (aes) {
                encryption = "aes";
                aesStrength = aes.strength;
                method = aes.method;
            }
        }

        // Resolve the real payload offset via the local header.
        const locFnLen = u16(bytes, localOffset + 26);
        const locExtraLen = u16(bytes, localOffset + 28);
        const dataOffset = localOffset + 30 + locFnLen + locExtraLen;

        entries.push({
            name,
            encrypted,
            encryption,
            compressionMethod: method,
            crc32,
            compressedSize,
            uncompressedSize,
            flags,
            modTime,
            aesStrength,
            dataOffset,
        });

        p += 46 + fnLen + extraLen + commentLen;
    }

    return { bytes, entries };
}

const aesSaltLen = (strength: 1 | 2 | 3) => 4 + strength * 4; // 8 / 12 / 16

/** Build the self-contained target the worker uses to test + verify passwords. */
export function buildCrackTarget(zip: ParsedZip, entry: ZipEntry): CrackTarget {
    const { bytes } = zip;
    if (entry.encryption === "zipcrypto") {
        const payload = bytes.slice(entry.dataOffset, entry.dataOffset + entry.compressedSize);
        const checkByte =
            (entry.flags & 0x0008) !== 0
                ? (entry.modTime >>> 8) & 0xff
                : (entry.crc32 >>> 24) & 0xff;
        return { type: "zipcrypto", payload, checkByte, method: entry.compressionMethod, crc32: entry.crc32 };
    }

    if (entry.encryption === "aes" && entry.aesStrength) {
        const sl = aesSaltLen(entry.aesStrength);
        const start = entry.dataOffset;
        const salt = bytes.slice(start, start + sl);
        const verify = bytes.slice(start + sl, start + sl + 2);
        const ctStart = start + sl + 2;
        const ctEnd = start + entry.compressedSize - 10;
        const ciphertext = bytes.slice(ctStart, ctEnd);
        const authCode = bytes.slice(ctEnd, start + entry.compressedSize);
        return { type: "aes", strength: entry.aesStrength, salt, verify, ciphertext, authCode };
    }

    throw new Error("not_encrypted");
}

/** Combine the selected groups + any custom chars into a deduped charset. */
export function buildCharset(groups: Record<GroupKey, boolean>, custom: string): string {
    let s = "";
    (Object.keys(CHAR_GROUPS) as GroupKey[]).forEach((g) => {
        if (groups[g]) s += CHAR_GROUPS[g];
    });
    s += custom;
    return Array.from(new Set(s)).join("");
}

// ---- Extraction (ZipCrypto) once the password is known ----

const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();

function crc32(data: Uint8Array): number {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
    const ds = new DecompressionStream("deflate-raw");
    const buf = await new Response(new Blob([data as BlobPart]).stream().pipeThrough(ds)).arrayBuffer();
    return new Uint8Array(buf);
}

/**
 * Decrypt + decompress a ZipCrypto entry with a known password and return the
 * plaintext bytes. Verifies the CRC so false-positive passwords are rejected.
 */
export async function extractZipCrypto(
    zip: ParsedZip,
    entry: ZipEntry,
    password: string,
): Promise<Uint8Array> {
    if (entry.encryption !== "zipcrypto") throw new Error("not_zipcrypto");
    const encd = zip.bytes.subarray(entry.dataOffset, entry.dataOffset + entry.compressedSize);

    let k0 = 0x12345678, k1 = 0x23456789, k2 = 0x34567890;
    const upd = (b: number) => {
        k0 = (CRC_TABLE[(k0 ^ b) & 0xff] ^ (k0 >>> 8)) >>> 0;
        k1 = (k1 + (k0 & 0xff)) >>> 0;
        k1 = (Math.imul(k1, 134775813) + 1) >>> 0;
        k2 = (CRC_TABLE[(k2 ^ (k1 >>> 24)) & 0xff] ^ (k2 >>> 8)) >>> 0;
    };
    const decByte = () => {
        const t = (k2 | 2) & 0xffff;
        return ((t * (t ^ 1)) >>> 8) & 0xff;
    };

    const pw = new TextEncoder().encode(password);
    for (let i = 0; i < pw.length; i++) upd(pw[i]);

    const out = new Uint8Array(encd.length);
    for (let i = 0; i < encd.length; i++) {
        const c = (encd[i] ^ decByte()) & 0xff;
        upd(c);
        out[i] = c;
    }
    const compressed = out.subarray(12);

    let plain: Uint8Array;
    if (entry.compressionMethod === 0) plain = compressed.slice();
    else if (entry.compressionMethod === 8) plain = await inflateRaw(compressed);
    else throw new Error("unsupported_method");

    if (crc32(plain) !== entry.crc32) throw new Error("crc_mismatch");
    return plain;
}
