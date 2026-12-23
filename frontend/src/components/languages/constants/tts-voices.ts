/**
 * Languages the free Google Translate voice reads (Google codes). Persian is read by the API (PIPER_VOICES); the
 * others (Belarusian, Esperanto, Armenian, Georgian, Macedonian, Slovenian...) by the device.
 */
const GOOGLE_VOICES = new Set([
    "af", "ar", "bg", "bn", "ca", "cs", "da", "de", "el", "en", "es", "et", "eu", "fi", "fr", "gl", "gu", "he", "hi", "hr",
    "hu", "id", "is", "it", "ja", "km", "ko", "la", "lt", "lv", "ms", "nl", "no", "pa", "pl", "pt", "ro", "ru", "sk", "sq",
    "sr", "sv", "sw", "ta", "th", "tl", "tr", "uk", "ur", "vi", "yue", "zh-CN", "zh-TW",
])

/** LingQ codes that Google writes differently. */
const GOOGLE_VOICE_CODES: Record<string, string> = { zh: "zh-CN", "zh-t": "zh-TW", hk: "yue", srp: "sr" }

/** Longest text Google and Piper read in one request (a longer sentence is read in parts). */
export const TTS_MAX_LENGTH = 200

/** The Google code of a learned language, or null when Google has no voice for it. */
export const googleVoice = (lang: string): string | null => {
    const code = GOOGLE_VOICE_CODES[lang] ?? lang
    return GOOGLE_VOICES.has(code) ? code : null
}

/** Languages read by a Piper voice of the API (the same list as backend/languages/speech.py). */
const PIPER_VOICES = new Set(["fa"])
export const hasPiperVoice = (lang: string): boolean => PIPER_VOICES.has(lang)
