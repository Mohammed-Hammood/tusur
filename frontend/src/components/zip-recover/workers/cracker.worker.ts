/// <reference lib="webworker" />
import type { Attack, CrackTarget, WorkerIn, WorkerOut } from "../types";

// Tests candidate passwords AND fully verifies each hit before reporting it, so
// it never returns a false positive:
// - ZipCrypto: cheap 1-byte header pre-check (~1/256 false positives), then full
//   decrypt + inflate + CRC-32. Only a real match is reported.
// - WinZip-AES: PBKDF2-HMAC-SHA1 derives the keys; cheap 2-byte verifier pre-check,
//   then an HMAC-SHA1 authentication check over the ciphertext.

const ctx = self as unknown as DedicatedWorkerGlobalScope;
let stopped = false;

const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();

function crc32(d: Uint8Array): number {
    let c = 0xffffffff;
    for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

const enc = new TextEncoder();

async function inflateRaw(data: Uint8Array): Promise<Uint8Array | null> {
    try {
        const ds = new DecompressionStream("deflate-raw");
        const buf = await new Response(new Blob([data as BlobPart]).stream().pipeThrough(ds)).arrayBuffer();
        return new Uint8Array(buf);
    } catch {
        return null;
    }
}

// ---- ZipCrypto ----
function zcHeaderCheck(
    pw: Uint8Array,
    payload: Uint8Array,
    checkByte: number,
): { k0: number; k1: number; k2: number } | null {
    let k0 = 0x12345678, k1 = 0x23456789, k2 = 0x34567890;
    for (let i = 0; i < pw.length; i++) {
        const b = pw[i];
        k0 = (CRC[(k0 ^ b) & 0xff] ^ (k0 >>> 8)) >>> 0;
        k1 = (k1 + (k0 & 0xff)) >>> 0;
        k1 = (Math.imul(k1, 134775813) + 1) >>> 0;
        k2 = (CRC[(k2 ^ (k1 >>> 24)) & 0xff] ^ (k2 >>> 8)) >>> 0;
    }
    let last = 0;
    for (let i = 0; i < 12; i++) {
        const t = (k2 | 2) & 0xffff;
        const d = ((t * (t ^ 1)) >>> 8) & 0xff;
        const c = (payload[i] ^ d) & 0xff;
        k0 = (CRC[(k0 ^ c) & 0xff] ^ (k0 >>> 8)) >>> 0;
        k1 = (k1 + (k0 & 0xff)) >>> 0;
        k1 = (Math.imul(k1, 134775813) + 1) >>> 0;
        k2 = (CRC[(k2 ^ (k1 >>> 24)) & 0xff] ^ (k2 >>> 8)) >>> 0;
        last = c;
    }
    return last === checkByte ? { k0, k1, k2 } : null;
}

async function zcVerify(
    keys: { k0: number; k1: number; k2: number },
    target: Extract<CrackTarget, { type: "zipcrypto" }>,
): Promise<boolean> {
    let { k0, k1, k2 } = keys;
    const body = target.payload.subarray(12);
    const out = new Uint8Array(body.length);
    for (let i = 0; i < body.length; i++) {
        const t = (k2 | 2) & 0xffff;
        const d = ((t * (t ^ 1)) >>> 8) & 0xff;
        const c = (body[i] ^ d) & 0xff;
        k0 = (CRC[(k0 ^ c) & 0xff] ^ (k0 >>> 8)) >>> 0;
        k1 = (k1 + (k0 & 0xff)) >>> 0;
        k1 = (Math.imul(k1, 134775813) + 1) >>> 0;
        k2 = (CRC[(k2 ^ (k1 >>> 24)) & 0xff] ^ (k2 >>> 8)) >>> 0;
        out[i] = c;
    }
    let plain: Uint8Array | null;
    if (target.method === 0) plain = out;
    else if (target.method === 8) plain = await inflateRaw(out);
    else return false;
    if (!plain) return false;
    return crc32(plain) === target.crc32;
}

// ---- WinZip-AES ----
async function aesDerive(pw: Uint8Array, strength: 1 | 2 | 3, salt: Uint8Array) {
    const keyLen = strength === 1 ? 16 : strength === 2 ? 24 : 32;
    const totalBits = (keyLen * 2 + 2) * 8;
    const km = await crypto.subtle.importKey("raw", pw as BufferSource, "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(
        await crypto.subtle.deriveBits(
            { name: "PBKDF2", hash: "SHA-1", salt: salt as BufferSource, iterations: 1000 },
            km,
            totalBits,
        ),
    );
    return { macKey: bits.slice(keyLen, keyLen * 2), verifier: bits.slice(keyLen * 2) };
}

async function aesVerifyHmac(macKey: Uint8Array, ciphertext: Uint8Array, authCode: Uint8Array) {
    const key = await crypto.subtle.importKey("raw", macKey as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
    const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, ciphertext as BufferSource));
    for (let i = 0; i < 10; i++) if (mac[i] !== authCode[i]) return false;
    return true;
}

async function aesTest(pw: Uint8Array, target: Extract<CrackTarget, { type: "aes" }>) {
    const { macKey, verifier } = await aesDerive(pw, target.strength, target.salt);
    if (verifier[0] !== target.verify[0] || verifier[1] !== target.verify[1]) return false;
    return aesVerifyHmac(macKey, target.ciphertext, target.authCode);
}

// ---- Candidate generators ----
function* dictionary(words: string[]): Generator<string> {
    for (const w of words) yield w;
}
function* bruteforce(charset: string, minLen: number, maxLen: number): Generator<string> {
    const n = charset.length;
    for (let len = minLen; len <= maxLen; len++) {
        const idx = new Array(len).fill(0);
        const chars = new Array(len).fill(charset[0]);
        while (true) {
            yield chars.join("");
            let p = len - 1;
            while (p >= 0) {
                idx[p]++;
                if (idx[p] < n) {
                    chars[p] = charset[idx[p]];
                    break;
                }
                idx[p] = 0;
                chars[p] = charset[0];
                p--;
            }
            if (p < 0) break;
        }
    }
}

function countTotal(attack: Attack): number | null {
    if (attack.kind === "dictionary") return attack.words.length;
    let total = 0;
    const n = attack.charset.length;
    for (let len = attack.minLen; len <= attack.maxLen; len++) {
        total += Math.pow(n, len);
        if (!Number.isFinite(total) || total > 1e15) return null;
    }
    return total;
}

const post = (msg: WorkerOut) => ctx.postMessage(msg);

async function run(target: CrackTarget, attack: Attack) {
    stopped = false;
    const total = countTotal(attack);
    const gen =
        attack.kind === "dictionary"
            ? dictionary(attack.words)
            : bruteforce(attack.charset, attack.minLen, attack.maxLen);

    let tried = 0;
    let last = "";
    const t0 = performance.now();
    const report = () => {
        const rate = tried / ((performance.now() - t0) / 1000 || 1);
        post({ type: "progress", tried, total, rate, last });
    };

    if (target.type === "zipcrypto") {
        for (const pw of gen) {
            if (stopped) return;
            last = pw;
            const keys = zcHeaderCheck(enc.encode(pw), target.payload, target.checkByte);
            if (keys && (await zcVerify(keys, target))) {
                post({ type: "found", password: pw, tried: tried + 1 });
                return;
            }
            tried++;
            if ((tried & 0x3fff) === 0) {
                report();
                await Promise.resolve();
            }
        }
    } else {
        const BATCH = 64;
        let batch: string[] = [];
        const flush = async (): Promise<string | null> => {
            const results = await Promise.all(batch.map((pw) => aesTest(enc.encode(pw), target)));
            for (let i = 0; i < results.length; i++) if (results[i]) return batch[i];
            return null;
        };
        for (const pw of gen) {
            if (stopped) return;
            batch.push(pw);
            last = pw;
            if (batch.length >= BATCH) {
                const hit = await flush();
                tried += batch.length;
                batch = [];
                report();
                if (hit) {
                    post({ type: "found", password: hit, tried });
                    return;
                }
            }
        }
        if (batch.length && !stopped) {
            const hit = await flush();
            tried += batch.length;
            if (hit) {
                post({ type: "found", password: hit, tried });
                return;
            }
        }
    }

    report();
    post({ type: "exhausted", tried });
}

ctx.onmessage = (e: MessageEvent<WorkerIn>) => {
    const msg = e.data;
    if (msg.type === "stop") {
        stopped = true;
        return;
    }
    if (msg.type === "start") {
        run(msg.target, msg.attack).catch((err) => {
            console.error("zip-recover worker error:", err);
            post({ type: "error" });
        });
    }
};
