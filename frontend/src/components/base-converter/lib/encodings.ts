/**
 * Text <-> Base64, Base64URL, Base32 (RFC 4648) and hex, both ways. The text is read and written as UTF-8,
 * so every language works. Decoding is strict: a character outside the alphabet is an error, not skipped.
 */

export const ENCODINGS = ["base64", "base64url", "base32", "hex"] as const
export type EncodingT = (typeof ENCODINGS)[number]
export const isEncoding = (value: unknown): value is EncodingT => ENCODINGS.includes(value as EncodingT)

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
const BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

/** Bytes -> characters of `bits` bits each (6 for Base64, 5 for Base32), padded with "=" to a multiple of `block`. */
function encodeBits(bytes: Uint8Array, alphabet: string, bits: number, block: number, pad: boolean): string {
    let out = ""
    let buffer = 0
    let size = 0
    for (const byte of bytes) {
        buffer = (buffer << 8) | byte
        size += 8
        while (size >= bits) {
            size -= bits
            out += alphabet[(buffer >> size) & ((1 << bits) - 1)]
        }
        buffer &= (1 << size) - 1
    }
    if (size > 0) out += alphabet[(buffer << (bits - size)) & ((1 << bits) - 1)]
    if (pad) while (out.length % block) out += "="
    return out
}

export type DecodeErrorT = { kind: "char"; char: string } | { kind: "length" }
export type DecodeResultT = { ok: true; bytes: Uint8Array } | { ok: false; error: DecodeErrorT }

/** Characters -> bytes. Padding ("=") is optional; spaces and line breaks are ignored. */
function decodeBits(text: string, alphabet: string, bits: number, ignoreCase: boolean): DecodeResultT {
    let s = text.replace(/\s/g, "").replace(/=+$/, "")
    if (ignoreCase) s = s.toUpperCase()
    // a group must leave fewer than 8 bits unused, or a character is missing
    if ((s.length * bits) % 8 >= bits) return { ok: false, error: { kind: "length" } }
    const bytes: number[] = []
    let buffer = 0
    let size = 0
    for (const char of s) {
        const index = alphabet.indexOf(char)
        if (index === -1) return { ok: false, error: { kind: "char", char } }
        buffer = (buffer << bits) | index
        size += bits
        if (size >= 8) {
            size -= 8
            bytes.push((buffer >> size) & 0xff)
        }
        buffer &= (1 << size) - 1
    }
    return { ok: true, bytes: Uint8Array.from(bytes) }
}

/** Bytes written as encoded text. */
export function encodeBytes(bytes: Uint8Array, encoding: EncodingT): string {
    switch (encoding) {
        case "base64": return encodeBits(bytes, BASE64, 6, 4, true)
        case "base64url": return encodeBits(bytes, BASE64URL, 6, 4, false)
        case "base32": return encodeBits(bytes, BASE32, 5, 8, true)
        case "hex": return Array.from(bytes, b => b.toString(16).padStart(2, "0").toUpperCase()).join(" ")
    }
}

/** Encoded text -> bytes. */
export function decodeText(text: string, encoding: EncodingT): DecodeResultT {
    switch (encoding) {
        case "base64": return decodeBits(text, BASE64, 6, false)
        case "base64url": return decodeBits(text, BASE64URL, 6, false)
        case "base32": return decodeBits(text, BASE32, 5, true)
        case "hex": {
            const s = text.replace(/\s|0x|,/gi, "")
            const bad = /[^0-9a-f]/i.exec(s)
            if (bad) return { ok: false, error: { kind: "char", char: bad[0] } }
            if (s.length % 2) return { ok: false, error: { kind: "length" } }
            return { ok: true, bytes: Uint8Array.from(s.match(/../g) ?? [], pair => parseInt(pair, 16)) }
        }
    }
}

export const encodeText = (text: string, encoding: EncodingT): string => encodeBytes(new TextEncoder().encode(text), encoding)

/** Bytes -> UTF-8 text, or null when they are not valid UTF-8 (binary data). */
export function bytesToText(bytes: Uint8Array): string | null {
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    } catch {
        return null
    }
}
