import { request } from "@/shared/api/request"

/**
 * Free Google Translate endpoint (the one of the Google Translate widgets): no key, and it answers browsers (CORS *),
 * so the sentence translation is requested straight from the frontend.
 * Answer: [[["translated part", "original part", ...], ...], null, "detected source", ...]
 */
const GOOGLE_TRANSLATE = "https://translate.googleapis.com/translate_a/single"

/** LingQ language codes that Google writes differently. */
const GOOGLE_CODES: Record<string, string> = { "zh": "zh-CN", "zh-t": "zh-TW", "hk": "yue", "srp": "sr", "he": "iw" }
export const toGoogleLanguage = (code: string): string => GOOGLE_CODES[code] ?? code

type GoogleAnswerT = [Array<[string, string, ...unknown[]]> | null, ...unknown[]]

export const translateSentence = async ({ text, from, to, signal }: { text: string; from: string; to: string; signal?: AbortSignal }): Promise<string> => {
    const qs = new URLSearchParams({ client: "gtx", sl: toGoogleLanguage(from), tl: toGoogleLanguage(to), dt: "t", q: text })
    const answer = await request<GoogleAnswerT>(`${GOOGLE_TRANSLATE}?${qs}`, { signal })
    // a long sentence comes back in several parts
    return (answer[0] ?? []).map((part) => part[0]).join("").trim()
}
