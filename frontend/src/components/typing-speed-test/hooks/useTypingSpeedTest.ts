"use client"
import { useEffect, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { TypingSpeedTestSettingsT } from "../types"
import type { BackendPageT, BackendQuoteT } from "@/shared/api/backend"
import { toLanguageCode } from "@/components/shared/language-select"
import { normalizeTypingText, speedSeconds, topMisses, totals, wordsPerMinute } from "../lib"
import { useTypingTestStore } from "../store"

export { sanitizeTypingSettings } from "../store"

/** One text of /api/tst. */
type TextItem = { id: number; text: string }

/** Quotes of the quotes app joined into long texts (a quote alone is too short for a test). */
const QUOTES_TEXT_LENGTH = 1500
const QUOTES_LIMIT = 100

/** Thrown when the quotes app has no quotes in the language: shown as its own message. */
export class NoQuotesError extends Error {}

async function fetchQuotes(language: TypingSpeedTestSettingsT["language"]): Promise<string[]> {
    // the test names its languages "english"...; the quotes of the new API use codes ("en")
    const { items } = await request<BackendPageT<BackendQuoteT>>(
        Endpoints.quotes({ language: toLanguageCode(language) ?? "en", limit: QUOTES_LIMIT, page: 1, order: "popular", query: "", category: "all", with_translations: false }),
    )
    const lines = items
        .map((quote) => normalizeTypingText(quote.text, language === "persian").replace(/\s+/g, " "))
        .filter(Boolean)
        .sort(() => Math.random() - 0.5)
    if (!lines.length) throw new NoQuotesError()
    const texts: string[] = []
    let current = ""
    for (const line of lines) {
        current = current ? `${current} ${line}` : line
        if (current.length >= QUOTES_TEXT_LENGTH) {
            texts.push(current)
            current = ""
        }
    }
    if (current) texts.push(current)
    return texts
}

async function fetchTypingTexts(filters: Pick<TypingSpeedTestSettingsT, "level" | "textType" | "language">): Promise<string[]> {
    if (filters.textType === "quotes") return fetchQuotes(filters.language)
    const { texts } = await request<{ texts: TextItem[] }>(Endpoints.typingTest(filters))
    if (!texts?.length) throw new Error("No texts returned")
    return texts.map((item) => item.text)
}

/** Keys that belong to a control (a list that is open, a text box), not to the test. */
const OWN_KEYS = "input, textarea, select, [contenteditable='true'], [role='listbox'], [role='option'], [role='menu'], [role='dialog']"
/** Enter and Space on these click them. */
const CLICKABLE = "button, a, [role='combobox'], [role='slider'], [role='switch']"

/**
 * The typing speed test page: texts (TanStack Query), the clock and the keyboard.
 * The state lives in `useTypingTestStore`; the saved data is read after mount (`ready`), so the server and client markup match.
 */
export function useTypingSpeedTest() {
    const store = useTypingTestStore()
    const { ready, settings, engine, customText, load, setSourceTexts, key, tick, countdownTick } = store

    useEffect(() => load(), [load])

    // Changing the language, the text type or the level asks for other texts (the query key holds them).
    // The texts stay as they are when the window gets the focus again, or the test would restart while typing.
    const { language, textType, level } = settings
    const isCustom = textType === "custom"
    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ["typingTexts", language, level, textType] as const,
        queryFn: () => fetchTypingTexts({ level, textType, language }),
        enabled: ready && !isCustom,
        retry: (count, failure) => !(failure instanceof NoQuotesError) && count < 2,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
    })

    // the texts of the settings: from the API, or the visitor's own text
    const custom = useMemo(() => {
        const text = normalizeTypingText(customText, language === "persian")
        return text ? [text] : null
    }, [customText, language])
    const source = !ready ? undefined : isCustom ? custom : data
    useEffect(() => {
        if (source?.length) setSourceTexts(source)
    }, [source, setSourceTexts])

    // The clock: whole seconds while the test runs, 3-2-1 before it.
    const { status } = engine
    useEffect(() => {
        if (status === "running") {
            const id = setInterval(tick, 250)
            return () => clearInterval(id)
        }
        if (status === "countdown") {
            const id = setInterval(countdownTick, 1000)
            return () => clearInterval(id)
        }
    }, [status, tick, countdownTick])

    // The physical keyboard is the input.
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return
            const target = e.target instanceof Element ? e.target : null
            if (target?.closest(OWN_KEYS)) return
            if (!(e.key.length === 1 || e.key === "Backspace" || e.key === "Enter")) return
            if ((e.key === "Enter" || e.key === " ") && target?.closest(CLICKABLE)) return
            e.preventDefault()
            key(e.key)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [key])

    const { correct, incorrect, typed } = totals(engine)
    const seconds = speedSeconds(engine)
    const weakKeys = useMemo(() => topMisses(engine.misses, 5), [engine.misses])

    return {
        ...store,
        isLoading: !ready || (!isCustom && isLoading),
        isError: !isCustom && isError,
        noQuotes: error instanceof NoQuotesError,
        /** The custom text type without a text yet. */
        needsCustomText: ready && isCustom && !custom,
        refetch,
        chars: engine.chars,
        index: engine.index,
        status,
        running: status === "running",
        finished: status === "finished",
        countdown: engine.countdown,
        /** Seconds shown by the clock: left in a time test, spent in a word-count test. */
        clock: settings.mode === "time" ? Math.max(0, engine.options.seconds - Math.floor(engine.elapsed)) : Math.floor(engine.elapsed),
        wordsDone: engine.wordsDone,
        correct,
        incorrect,
        accuracy: typed > 0 ? Math.round((100 * correct) / typed) : 0,
        wpm: wordsPerMinute(correct, Math.max(seconds, 1)),
        raw: wordsPerMinute(typed, Math.max(seconds, 1)),
        elapsed: seconds,
        samples: engine.samples,
        misses: engine.misses,
        weakKeys,
        practicing: store.practice !== null,
        nextChar: engine.chars[engine.index]?.char ?? null,
    }
}

export type TypingSpeedTestT = ReturnType<typeof useTypingSpeedTest>
