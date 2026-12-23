import { NextRequest, NextResponse } from "next/server";
import { TRANSLATION_MAX_LENGTH } from "@/shared/constants/translator";

/**
 * Sentence translation with the providers that need an API key (the languages app).
 * The keys stay on the server; a provider is offered only when its key is set:
 *   DEEPL_API_KEY (a free key ends with ":fx" and uses api-free.deepl.com)
 * Google and MyMemory are free and are called from the browser, not from here.
 *
 * GET  -> { providers: ["deepl", ...] }        configured providers
 * POST { provider, text, from, to } -> { translation }
 */
type ProviderT = "deepl";

const LANG = /^[a-z]{2,4}(-[a-z]{1,4})?$/i;
const MAX_TEXT = TRANSLATION_MAX_LENGTH;

/** A variable that is missing, empty or only spaces counts as not set (e.g. `DEEPL_API_KEY=` in .env). */
const env = (name: string): string => (process.env[name] ?? "").trim();

const configured = (): ProviderT[] => [
    ...(env("DEEPL_API_KEY") ? (["deepl"] as const) : []),
];

/** DeepL wants upper-case codes, and a region for English / Portuguese targets. */
const deeplTarget = (to: string): string => ({ en: "EN-US", pt: "PT-BR", zh: "ZH-HANS", "zh-t": "ZH-HANT" } as Record<string, string>)[to] ?? to.toUpperCase();

async function deepl(text: string, from: string, to: string): Promise<string> {
    const key = env("DEEPL_API_KEY");
    const host = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
    const res = await fetch(`${host}/v2/translate`, {
        method: "POST",
        headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: [text], source_lang: from.split("-")[0].toUpperCase(), target_lang: deeplTarget(to.toLowerCase()) }),
    });
    if (!res.ok) throw new Error(`deepl ${res.status}`);
    const data = (await res.json()) as { translations: { text: string }[] };
    return data.translations[0]?.text ?? "";
}

const TRANSLATE: Record<ProviderT, (text: string, from: string, to: string) => Promise<string>> = { deepl };

/** Only this site may use the keys (a request from another origin is refused). */
const isSameOrigin = (req: NextRequest): boolean => {
    const origin = req.headers.get("origin");
    return !origin || origin === req.nextUrl.origin;
};

export async function GET() {
    return NextResponse.json({ providers: configured() });
}

export async function POST(req: NextRequest) {
    if (!isSameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

    const body = (await req.json().catch(() => null)) as { provider?: string; text?: string; from?: string; to?: string } | null;
    const provider = body?.provider as ProviderT | undefined;
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const { from = "", to = "" } = body ?? {};

    if (!provider || !(provider in TRANSLATE)) return NextResponse.json({ error: "unknown_provider" }, { status: 400 });
    if (!configured().includes(provider)) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    if (!text || text.length > MAX_TEXT || !LANG.test(from) || !LANG.test(to)) return NextResponse.json({ error: "bad_request" }, { status: 400 });

    try {
        return NextResponse.json({ translation: await TRANSLATE[provider](text, from, to) });
    } catch (error) {
        console.error("Translation failed:", error);
        return NextResponse.json({ error: "translation_failed" }, { status: 502 });
    }
}
