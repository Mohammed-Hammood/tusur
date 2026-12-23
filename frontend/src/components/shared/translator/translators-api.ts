import { request } from "@/shared/api/request"
import type { TranslatorT } from "@/shared/types"
import { toGoogleLanguage, translateSentence as translateWithGoogle } from "./google-translate-api"

type TranslateArgsT = { text: string; from: string; to: string; signal?: AbortSignal }

/** MyMemory (free, no key, CORS *): ~5000 characters a day per browser. A full quota still answers 200, with another responseStatus. */
const translateWithMyMemory = async ({ text, from, to, signal }: TranslateArgsT): Promise<string> => {
    const qs = new URLSearchParams({ q: text, langpair: `${toGoogleLanguage(from)}|${toGoogleLanguage(to)}` })
    const data = await request<{ responseStatus: number | string; responseData: { translatedText: string } }>(
        `https://api.mymemory.translated.net/get?${qs}`,
        { signal },
    )
    if (Number(data.responseStatus) !== 200) throw new Error(`MyMemory: ${data.responseStatus}`)
    return data.responseData.translatedText.trim()
}

/** DeepL needs an API key: the server (app/api/translate) adds it. */
const translateOnServer = (provider: TranslatorT, { text, from, to, signal }: TranslateArgsT): Promise<string> =>
    request<{ translation: string }>("/api/translate", { method: "POST", body: { provider, text, from, to }, signal })
        .then((data) => data.translation)

/** Translators that work without anything on the server. */
export const BROWSER_TRANSLATORS: TranslatorT[] = ["google", "mymemory"]

export const translateWith = (provider: TranslatorT, args: TranslateArgsT): Promise<string> => {
    if (provider === "google") return translateWithGoogle(args)
    if (provider === "mymemory") return translateWithMyMemory(args)
    return translateOnServer(provider, args)
}

/** Keyed translators whose key is set on the server. */
export const fetchServerTranslators = ({ signal }: { signal?: AbortSignal }) =>
    request<{ providers: TranslatorT[] }>("/api/translate", { signal }).then((data) => data.providers)
