import type { VoiceSourceT } from "@/shared/types"
import { Endpoints } from "@/shared/constants/endpoints"
import { googleVoice, hasPiperVoice, TTS_MAX_LENGTH } from "../constants/tts-voices"
import { splitForSpeech } from "./speech-text"

/** LingQ codes -> language tags of the speech voices. */
const SPEECH_TAGS: Record<string, string> = { "zh-t": "zh-TW", hk: "zh-HK", srp: "sr", zh: "zh-CN" }

/** Something can read text aloud: the online voices (an <audio>), or the device (Web Speech API). */
export const canSpeak = (): boolean =>
    typeof window !== "undefined" && (typeof Audio === "function" || "speechSynthesis" in window)

const canSpeakOnDevice = (): boolean => typeof window !== "undefined" && "speechSynthesis" in window

type SpeakOptions = {
    /** speed: 1 is normal */
    rate?: number
    /** "online" (default): Google's or Piper's free voice, whichever has the language; the device reads when the chosen one has no voice */
    source?: VoiceSourceT
    /** called once, when the reading ends, is stopped or is replaced by another one */
    onEnd?: () => void
}

/** Only the last request plays (a quick second click must not be overtaken by the first one). */
let lastRequest = 0
let playing: HTMLAudioElement | null = null
/** `onEnd` of the text that is being read. */
let onReadingEnd: (() => void) | undefined
/** Kept until they are read: Chrome forgets an utterance nobody holds, and its "end" never comes. */
let utterances: SpeechSynthesisUtterance[] = []

const finish = (): void => {
    const callback = onReadingEnd
    onReadingEnd = undefined
    playing = null
    utterances = []
    callback?.()
}

/** Stops what is being read aloud (nothing happens when nothing is). */
export const stopSpeaking = (): void => {
    lastRequest += 1
    playing?.pause()
    if (canSpeakOnDevice()) window.speechSynthesis.cancel()
    finish()
}

/** Reads with a voice of the device (offline; many devices have no Persian or Arabic voice). */
const speakOnDevice = (parts: string[], lang: string, rate: number, request: number): void => {
    if (!canSpeakOnDevice()) return finish()
    const tag = SPEECH_TAGS[lang] ?? lang
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith(tag.toLowerCase()))
    utterances = parts.map((part) => {
        const utterance = new SpeechSynthesisUtterance(part)
        utterance.lang = tag
        utterance.rate = rate
        if (voice) utterance.voice = voice
        return utterance
    })
    const last = utterances[utterances.length - 1]
    last.onend = last.onerror = () => {
        if (request === lastRequest) finish()
    }
    // the browser reads them one after another
    utterances.forEach((utterance) => window.speechSynthesis.speak(utterance))
}

// --- Online voices: Google (server route api/tts), Piper for Persian (the API) ---
type OnlineVoiceT = "google" | "piper"

/** The online voice that reads a language with this setting; null = the device reads it. */
const onlineVoice = (lang: string, source: VoiceSourceT): OnlineVoiceT | null => {
    if ((source === "online" || source === "piper") && hasPiperVoice(lang)) return "piper"
    if ((source === "online" || source === "google") && googleVoice(lang)) return "google"
    return null
}

/** The sounds already fetched in this tab: the same word plays at once (object URLs, the newest last). */
const sounds = new Map<string, string>()
const SOUNDS_KEPT = 150

async function soundUrl(text: string, lang: string, voice: OnlineVoiceT): Promise<string> {
    const query = new URLSearchParams({ text, lang }).toString()
    const key = `${voice}?${query}`
    const known = sounds.get(key)
    if (known) return known
    const res = await fetch(voice === "piper" ? Endpoints.languagesSpeech({ text, lang }) : `/api/tts?${query}`)
    if (!res.ok) throw new Error(`tts ${res.status}`)
    const url = URL.createObjectURL(await res.blob())
    sounds.set(key, url)
    while (sounds.size > SOUNDS_KEPT) {
        const [oldest, oldUrl] = sounds.entries().next().value as [string, string]
        URL.revokeObjectURL(oldUrl)
        sounds.delete(oldest)
    }
    return url
}

/** Plays one sound to its end. */
const playToEnd = (audio: HTMLAudioElement, url: string, rate: number): Promise<void> =>
    new Promise((resolve, reject) => {
        audio.onended = () => resolve()
        audio.onerror = () => reject(new Error("audio"))
        audio.src = url
        // a new src puts the speed back to 1
        audio.playbackRate = rate
        audio.play().catch(reject)
    })

/** Reads the parts one after another; the device takes over from the part that fails. */
async function speakOnline(parts: string[], lang: string, voice: OnlineVoiceT, rate: number | undefined, request: number): Promise<void> {
    const audio = new Audio()
    playing = audio
    for (const [i, part] of parts.entries()) {
        try {
            const url = await soundUrl(part, lang, voice)
            if (request !== lastRequest) return
            // the next part is fetched meanwhile, so there is no gap; if it fails, its own turn deals with it
            if (parts[i + 1]) soundUrl(parts[i + 1], lang, voice).catch(() => undefined)
            await playToEnd(audio, url, rate ?? 1)
        } catch {
            if (request === lastRequest) speakOnDevice(parts.slice(i), lang, rate ?? 0.9, request)
            return
        }
        if (request !== lastRequest) return
    }
    finish()
}

/**
 * Reads a word / sentence aloud in the learned language with the voice of the settings, or the device's voice when
 * that one does not have the language or the request fails. A long text is read in parts (splitForSpeech).
 * A new text stops the previous one.
 */
export const speak = (text: string, lang: string, { rate, source = "online", onEnd }: SpeakOptions = {}): void => {
    stopSpeaking()
    const parts = splitForSpeech(text, TTS_MAX_LENGTH)
    if (!canSpeak() || parts.length === 0) return onEnd?.()
    onReadingEnd = onEnd
    const request = lastRequest
    const voice = onlineVoice(lang, source)
    if (voice) void speakOnline(parts, lang, voice, rate, request)
    else speakOnDevice(parts, lang, rate ?? 0.9, request)
}

/** Words due for review: due date passed (or now), oldest first. */
export const isDue = (due: string, now = Date.now()): boolean => Date.parse(due) <= now
