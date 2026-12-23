import { createPersistedStore } from "@/shared/lib/persisted-store"
import type { TypingActivityDayT, TypingSpeedTestHistoryItemT, TypingSpeedTestSettingsT, TypingSpeedTestStorageT } from "../types"
import {
    TYPING_BACKGROUND_COLORS, TYPING_COUNTDOWN_SECONDS, TYPING_DAILY_GOALS, TYPING_FONT_COLORS, TYPING_FONT_SIZE, TYPING_LANGUAGES,
    TYPING_LEVELS, TYPING_MAX_WIDTH, TYPING_MINUTES, TYPING_TEXT_LINES, TYPING_TEXT_TYPES, TYPING_WORDS,
    TYPING_ACTIVITY_DAYS, TYPING_CUSTOM_TEXT_MAX, TYPING_DEFAULT_SETTINGS, TYPING_SPEED_TEST_HISTORY_LIMIT,
} from "../constants"
import {
    bestWpm, comparableResults, engineReducer, initialEngineState, practiceText, speedSeconds, topMisses, totals, wordsPerMinute,
    type EngineActionT, type EngineOptionsT, type EngineStateT,
} from "../lib"
import { localDateKey } from "@/shared/lib/datetime"

const clamp = (value: unknown, { min, max }: { min: number; max: number }, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback

const pick = <T,>(value: T, allowed: readonly T[], fallback: T): T => (allowed.includes(value) ? value : fallback)
const bool = (value: unknown, fallback: boolean): boolean => (typeof value === "boolean" ? value : fallback)

/** Saved settings with a value the page does not offer get the default instead. */
export const sanitizeTypingSettings = (saved: TypingSpeedTestSettingsT, defaults: TypingSpeedTestSettingsT): TypingSpeedTestSettingsT => ({
    ...saved,
    language: pick(saved.language, TYPING_LANGUAGES, defaults.language),
    textType: pick(saved.textType, TYPING_TEXT_TYPES, defaults.textType),
    level: pick(saved.level, TYPING_LEVELS, defaults.level),
    minutes: pick(saved.minutes, TYPING_MINUTES, defaults.minutes),
    mode: pick(saved.mode, ["time", "words"] as const, defaults.mode),
    words: pick(saved.words, TYPING_WORDS, defaults.words),
    dailyGoal: pick(saved.dailyGoal, TYPING_DAILY_GOALS, defaults.dailyGoal),
    stopOnError: bool(saved.stopOnError, defaults.stopOnError),
    noBackspace: bool(saved.noBackspace, defaults.noBackspace),
    countdown: bool(saved.countdown, defaults.countdown),
    showKeyboard: bool(saved.showKeyboard, defaults.showKeyboard),
    backgroundColor: pick(saved.backgroundColor, TYPING_BACKGROUND_COLORS, defaults.backgroundColor),
    fontColor: pick(saved.fontColor, TYPING_FONT_COLORS, defaults.fontColor),
    fontSize: clamp(saved.fontSize, TYPING_FONT_SIZE, defaults.fontSize),
    textLines: clamp(saved.textLines, TYPING_TEXT_LINES, defaults.textLines),
    maxWidth: clamp(saved.maxWidth, TYPING_MAX_WIDTH, defaults.maxWidth),
})

/** Adds typing time to a day (`date`: local "YYYY-MM-DD"); keeps the last TYPING_ACTIVITY_DAYS days, oldest first. */
const withActivity = (activity: TypingActivityDayT[], date: string, seconds: number): TypingActivityDayT[] =>
    (activity.some(item => item.date === date)
        ? activity.map(item => item.date === date ? { ...item, seconds: item.seconds + seconds } : item)
        : [...activity, { date, seconds }]
    ).sort((a, b) => a.date.localeCompare(b.date)).slice(-TYPING_ACTIVITY_DAYS)

const isHistoryItem = (item: unknown): item is TypingSpeedTestHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<TypingSpeedTestHistoryItemT>
    const num = (value: unknown) => typeof value === "number" && Number.isFinite(value)
    return typeof it.id === "string" && typeof it.created === "string" && num(it.wpm) && num(it.raw) && num(it.accuracy)
        && num(it.correct) && num(it.incorrect) && num(it.minutes) && TYPING_LANGUAGES.includes(it.language!) && num(it.level)
}
const isActivityDay = (item: unknown): item is TypingActivityDayT =>
    !!item && typeof item === "object" && typeof (item as TypingActivityDayT).date === "string" && Number.isFinite((item as TypingActivityDayT).seconds)

/** Anything read from the storage -> valid saved data. */
export function repairTypingData(saved: unknown): TypingSpeedTestStorageT {
    const s = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof TypingSpeedTestStorageT, unknown>>
    const settings = s.settings && typeof s.settings === "object" ? { ...TYPING_DEFAULT_SETTINGS, ...(s.settings as Partial<TypingSpeedTestSettingsT>) } : TYPING_DEFAULT_SETTINGS
    return {
        settings: sanitizeTypingSettings(settings, TYPING_DEFAULT_SETTINGS),
        history: (Array.isArray(s.history) ? s.history : []).filter(isHistoryItem).slice(0, TYPING_SPEED_TEST_HISTORY_LIMIT),
        customText: typeof s.customText === "string" ? s.customText.slice(0, TYPING_CUSTOM_TEXT_MAX) : "",
        activity: (Array.isArray(s.activity) ? s.activity : []).filter(isActivityDay).slice(-TYPING_ACTIVITY_DAYS),
    }
}

const optionsOf = (settings: TypingSpeedTestSettingsT): EngineOptionsT => ({
    mode: settings.mode,
    seconds: settings.minutes * 60,
    words: settings.words,
    stopOnError: settings.stopOnError,
    noBackspace: settings.noBackspace,
})

/** Settings that ask for other texts. */
const SOURCE_KEYS: (keyof TypingSpeedTestSettingsT)[] = ["language", "level", "textType"]
/** Settings that change how a test runs: a new test starts with the same text. */
const TEST_KEYS: (keyof TypingSpeedTestSettingsT)[] = ["mode", "minutes", "words", "stopOnError", "noBackspace", "countdown"]

type TypingTestStore = TypingSpeedTestStorageT & {
    /** false until the saved data is read on the client (the server render uses the defaults). */
    ready: boolean
    /** Texts of the settings (from the API, or the custom text). */
    sourceTexts: string[]
    /** A "weak keys" text replaces them until the settings change or the practice ends. */
    practice: string[] | null
    engine: EngineStateT
    /** Date.now() of the start of the clock. */
    startedAt: number | null
    /** The best speed (same language and level) before the last finished test: null when it was the first one. */
    previousBest: number | null

    load: () => void
    updateSettings: (patch: Partial<TypingSpeedTestSettingsT>) => void
    resetSettings: () => void
    setCustomText: (text: string) => void
    /** New texts for the settings: a new test starts with a random one (not during a practice). */
    setSourceTexts: (texts: string[]) => void
    /** A new test, with the next text by default. */
    restart: () => void
    key: (key: string) => void
    tick: () => void
    countdownTick: () => void
    startPractice: () => void
    stopPractice: () => void
    removeHistoryItem: (id: string) => void
    clearHistory: () => void
}

/**
 * State of the typing speed test page: settings, history and daily activity (saved on this device under
 * `wot:typing-speed-test`, see `createPersistedStore`) and the running test (`engine`, see lib/engine.ts).
 */
export const useTypingTestStore = createPersistedStore<TypingTestStore, TypingSpeedTestStorageT>((set, get, api) => {
    const texts = () => get().practice ?? get().sourceTexts

    /** Runs an engine action; a test that just finished is saved. */
    const dispatch = (action: EngineActionT, extra: Partial<TypingTestStore> = {}) => {
        const before = get().engine
        const engine = engineReducer(before, action)
        set({ engine, ...extra })
        if (before.status !== "finished" && engine.status === "finished") finish()
    }

    const newTest = (textIndex: number) => {
        const list = texts()
        if (!list.length) return
        const { settings } = get()
        dispatch(
            { type: "load", texts: list, textIndex: textIndex % list.length, options: optionsOf(settings), countdown: settings.countdown ? TYPING_COUNTDOWN_SECONDS : 0 },
            { startedAt: null },
        )
    }

    const finish = () => {
        const { engine, settings, practice } = get()
        const { correct, incorrect, typed } = totals(engine)
        if (typed === 0) return
        const seconds = speedSeconds(engine)
        const isPractice = practice !== null
        const previousBest = isPractice ? get().previousBest : bestWpm(comparableResults(get().history, settings.language, settings.level))
        const result: Omit<TypingSpeedTestHistoryItemT, "id" | "created"> = {
            wpm: wordsPerMinute(correct, seconds),
            raw: wordsPerMinute(typed, seconds),
            accuracy: Math.round((100 * correct) / typed),
            correct,
            incorrect,
            minutes: Math.round((seconds / 60) * 100) / 100,
            language: settings.language,
            level: settings.level,
            textType: settings.textType,
            samples: engine.samples,
            misses: Object.fromEntries(topMisses(engine.misses, 10)),
            ...(settings.mode === "words" ? { words: settings.words } : {}),
            ...(isPractice ? { practice: true } : {}),
        }
        const history = [{ ...result, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created: new Date().toISOString() }, ...get().history].slice(0, TYPING_SPEED_TEST_HISTORY_LIMIT)
        set({ history, activity: withActivity(get().activity, localDateKey(new Date()), Math.round(seconds)), previousBest })
    }

    const elapsedNow = (): number => {
        const { startedAt } = get()
        return startedAt === null ? 0 : (Date.now() - startedAt) / 1000
    }

    return {
        ready: false,
        settings: TYPING_DEFAULT_SETTINGS,
        history: [],
        activity: [],
        customText: "",
        sourceTexts: [],
        practice: null,
        engine: initialEngineState,
        startedAt: null,
        previousBest: null,

        load: () => {
            if (api.persist.hasHydrated()) set({ ready: true })
            else void Promise.resolve(api.persist.rehydrate()).then(() => set({ ready: true }))
        },

        updateSettings: (patch) => {
            const current = get().settings
            const settings = { ...current, ...patch }
            const changed = (keys: (keyof TypingSpeedTestSettingsT)[]) => keys.some((key) => settings[key] !== current[key])
            // other texts are asked for: a practice text belongs to the old ones
            set(changed(SOURCE_KEYS) ? { settings, practice: null } : { settings })
            if (!changed(SOURCE_KEYS) && changed(TEST_KEYS)) newTest(get().engine.textIndex)
        },

        resetSettings: () => {
            set({ settings: TYPING_DEFAULT_SETTINGS, practice: null })
            newTest(get().engine.textIndex)
        },

        setCustomText: (text) => set({ customText: text.slice(0, TYPING_CUSTOM_TEXT_MAX) }),

        setSourceTexts: (list) => {
            set({ sourceTexts: list })
            if (get().practice === null) newTest(Math.floor(Math.random() * Math.max(list.length, 1)))
        },

        restart: () => newTest(get().engine.textIndex + 1),

        key: (key) => {
            const { engine } = get()
            if (engine.status === "idle") {
                // the clock starts with the first key
                dispatch({ type: "key", key, texts: texts(), elapsed: 0 }, { startedAt: Date.now() })
                return
            }
            dispatch({ type: "key", key, texts: texts(), elapsed: elapsedNow() })
        },

        tick: () => {
            if (get().engine.status !== "running") return
            dispatch({ type: "tick", elapsed: Math.floor(elapsedNow()) })
        },

        countdownTick: () => {
            const before = get().engine.status
            dispatch({ type: "countdown" })
            // after 3-2-1 the clock runs without waiting for a key
            if (before === "countdown" && get().engine.status === "running") set({ startedAt: Date.now() })
        },

        startPractice: () => {
            const keys = topMisses(get().engine.misses, 5).map(([key]) => key)
            const text = practiceText(get().sourceTexts, keys)
            if (!text) return
            set({ practice: [text] })
            newTest(0)
        },

        stopPractice: () => {
            set({ practice: null })
            newTest(Math.floor(Math.random() * Math.max(get().sourceTexts.length, 1)))
        },

        removeHistoryItem: (id) => set({ history: get().history.filter(item => item.id !== id) }),
        clearHistory: () => set({ history: [] }),
    }
}, {
    name: "typing-speed-test",
    version: 1,
    // the custom text changes on every key: write after a pause
    saveDelay: 400,
    save: ({ settings, history, customText, activity }) => ({ settings, history, customText, activity }),
    repair: repairTypingData,
})
