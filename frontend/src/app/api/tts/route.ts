import { createHash } from "node:crypto";
import { kv } from "@vercel/kv";
import { NextRequest, NextResponse } from "next/server";
import { googleVoice, TTS_MAX_LENGTH } from "@/components/languages/constants";

/**
 * Text to speech with the free voice of Google Translate (no key, no account).
 *   GET /api/tts?text=hola&lang=es    -> audio/mpeg
 *
 * It is the unofficial endpoint of the Google Translate page: it may refuse or limit requests. Then the route
 * answers an error and the app reads with the device's voice.
 *
 * The same text is the same sound: answers are kept (memory of this instance, Vercel KV when configured) and the
 * browser / CDN may keep them for a year. New texts are limited per visitor, so Google does not block the server.
 */
export const runtime = "nodejs";

const GOOGLE_TTS = "https://translate.google.com/translate_tts";
const TIMEOUT_MS = 8_000;

// ---------------------------------------------------------------------------
// Cache: memory (bounded by size) + Vercel KV (shared by the instances)
// ---------------------------------------------------------------------------
const MEMORY_MAX_BYTES = 30 * 1024 * 1024;
const KV_PREFIX = "wot:tts:v2:";
const KV_TTL_S = 60 * 60 * 24 * 180;
const kvEnabled = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

const globalForTts = globalThis as unknown as {
    __ttsMemory?: Map<string, Buffer>;
    __ttsMemoryBytes?: { value: number };
    __ttsInflight?: Map<string, Promise<Buffer>>;
    __ttsHits?: Map<string, number[]>;
};
const memory = (globalForTts.__ttsMemory ??= new Map<string, Buffer>());
const memoryBytes = (globalForTts.__ttsMemoryBytes ??= { value: 0 });
const inflight = (globalForTts.__ttsInflight ??= new Map<string, Promise<Buffer>>());

function remember(key: string, audio: Buffer) {
    const old = memory.get(key);
    if (old) memoryBytes.value -= old.length;
    memory.delete(key); // re-insert: the Map keeps the newest last
    memory.set(key, audio);
    memoryBytes.value += audio.length;
    while (memoryBytes.value > MEMORY_MAX_BYTES && memory.size > 1) {
        const [oldest, value] = memory.entries().next().value as [string, Buffer];
        memory.delete(oldest);
        memoryBytes.value -= value.length;
    }
}

// ---------------------------------------------------------------------------
// Rate limit of new texts (cached ones are free): per visitor, per minute and per day
// ---------------------------------------------------------------------------
const LIMITS = [
    { windowMs: 60_000, max: 40 },
    { windowMs: 24 * 60 * 60_000, max: 1500 },
];
const hits = (globalForTts.__ttsHits ??= new Map<string, number[]>());

function allowed(visitor: string): boolean {
    const now = Date.now();
    const recent = (hits.get(visitor) ?? []).filter((time) => now - time < LIMITS[LIMITS.length - 1].windowMs);
    if (LIMITS.some(({ windowMs, max }) => recent.filter((time) => now - time < windowMs).length >= max)) {
        hits.set(visitor, recent);
        return false;
    }
    recent.push(now);
    hits.set(visitor, recent);
    if (hits.size > 10_000) hits.delete(hits.keys().next().value as string);
    return true;
}

const visitorOf = (req: NextRequest): string =>
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";

// ---------------------------------------------------------------------------
// Google Translate
// ---------------------------------------------------------------------------
async function synthesize(text: string, voice: string): Promise<Buffer> {
    const query = new URLSearchParams({ ie: "UTF-8", client: "tw-ob", tl: voice, q: text });
    const res = await fetch(`${GOOGLE_TTS}?${query}`, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`google tts ${res.status}`);
    // a blocked server gets an HTML page: never keep it as a sound
    if (!res.headers.get("content-type")?.startsWith("audio/")) throw new Error("google tts: not a sound");
    return Buffer.from(await res.arrayBuffer());
}

const audio = (body: Buffer, cached: boolean) =>
    new NextResponse(new Uint8Array(body), {
        headers: {
            "Content-Type": "audio/mpeg",
            "Content-Length": String(body.length),
            // the same text is always the same sound
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Cache": cached ? "HIT" : "MISS",
        },
    });

export async function GET(req: NextRequest) {
    const params = req.nextUrl.searchParams;
    const text = (params.get("text") ?? "").replace(/\s+/g, " ").trim();

    const voice = googleVoice(params.get("lang") ?? "");
    if (!text || text.length > TTS_MAX_LENGTH) return NextResponse.json({ error: "bad_text" }, { status: 400 });
    if (!voice) return NextResponse.json({ error: "no_voice" }, { status: 404 });

    const key = createHash("sha256").update(`${voice}\n${text}`).digest("hex");

    const fromMemory = memory.get(key);
    if (fromMemory) return audio(fromMemory, true);
    if (kvEnabled) {
        try {
            const saved = await kv.get<string>(KV_PREFIX + key);
            if (saved) {
                const body = Buffer.from(saved, "base64");
                remember(key, body);
                return audio(body, true);
            }
        } catch { /* KV is only a booster: go on without it */ }
    }

    let pending = inflight.get(key);
    if (!pending) {
        if (!allowed(visitorOf(req))) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
        pending = synthesize(text, voice).finally(() => inflight.delete(key));
        inflight.set(key, pending);
    }
    try {
        const body = await pending;
        remember(key, body);
        if (kvEnabled) kv.set(KV_PREFIX + key, body.toString("base64"), { ex: KV_TTL_S }).catch(() => { });
        return audio(body, false);
    } catch (error) {
        console.error("TTS failed:", error);
        return NextResponse.json({ error: "tts_unavailable" }, { status: 502 });
    }
}
