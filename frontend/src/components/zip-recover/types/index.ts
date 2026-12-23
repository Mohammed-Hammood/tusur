// Types used only by the zip-recover mini-app.

export type Encryption = "zipcrypto" | "aes" | "none";

export interface ZipEntry {
    name: string;
    encrypted: boolean;
    encryption: Encryption;
    /** Real compression method (for AES this comes from the 0x9901 extra field). */
    compressionMethod: number;
    crc32: number;
    compressedSize: number;
    uncompressedSize: number;
    flags: number;
    modTime: number;
    aesStrength?: 1 | 2 | 3;
    /** Absolute offset of the file payload within the archive bytes. */
    dataOffset: number;
}

/** The self-contained info the worker needs to test AND fully verify a password. */
export type CrackTarget =
    | {
          type: "zipcrypto";
          /** Full encrypted payload (12-byte header + encrypted compressed data). */
          payload: Uint8Array;
          /** Expected final decrypted header byte — fast pre-check only. */
          checkByte: number;
          /** Real compression method of the payload after the header (0 or 8). */
          method: number;
          /** CRC-32 of the decompressed plaintext — the authoritative check. */
          crc32: number;
      }
    | {
          type: "aes";
          strength: 1 | 2 | 3;
          salt: Uint8Array;
          /** 2-byte password verification value — fast pre-check only. */
          verify: Uint8Array;
          /** Encrypted (compressed) data, between the verifier and the auth code. */
          ciphertext: Uint8Array;
          /** 10-byte truncated HMAC-SHA1 authentication code — the authoritative check. */
          authCode: Uint8Array;
      };

export type Attack =
    | { kind: "dictionary"; words: string[] }
    | { kind: "bruteforce"; charset: string; minLen: number; maxLen: number };

/** The toggleable character sets for the brute-force attack. */
export type GroupKey =
    | "digits"
    | "lower"
    | "upper"
    | "russianLower"
    | "russianUpper"
    | "arabicDigits"
    | "arabicLetters"
    | "symbols";

// ---- Worker message protocol ----

export interface StartMsg {
    type: "start";
    target: CrackTarget;
    attack: Attack;
}
export interface StopMsg {
    type: "stop";
}
export type WorkerIn = StartMsg | StopMsg;

export interface ProgressMsg {
    type: "progress";
    tried: number;
    total: number | null;
    rate: number;
    last: string;
}
export interface FoundMsg {
    type: "found";
    password: string;
    tried: number;
}
export interface ExhaustedMsg {
    type: "exhausted";
    tried: number;
}
export interface ErrorMsg {
    type: "error";
}
export type WorkerOut = ProgressMsg | FoundMsg | ExhaustedMsg | ErrorMsg;

/** UI-facing recovery result. */
export type RecoveryResult =
    | { ok: true; password: string }
    | { ok: false; reason: "exhausted" | "error" };
