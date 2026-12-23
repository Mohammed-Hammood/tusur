import i18nConfig from "@/shared/i18n/i18n-config"
import {
    ACTIVITY_DAYS, DEFAULT_READER_SETTINGS, FONT_FAMILIES, LESSON_PROGRESS_LIMIT, LESSONS_HISTORY_LIMIT, PLAYBACK_RATES,
    READER_FONT_SIZE, READER_LINE_HEIGHTS, READER_SITE_FONT, READER_THEMES, READER_WIDTH, REVIEW_INTERVALS_DAYS,
    SAVED_WORDS_LIMIT, TRANSLATORS, VOICE_SOURCES,
} from "@/shared/constants"
import type { DailyActivityT, LanguagesReaderSettingsT, LessonHistoryItemT, LessonProgressT, SavedWordT } from "@/shared/types"
import type { LanguagesStorageT } from "../types"

/** The strings of a saved list (anything else is dropped). */
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [])
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object"
const oneOf = <T,>(options: readonly T[], value: unknown, fallback: T): T => (options.includes(value as T) ? value as T : fallback)
const inRange = (value: unknown, { min, max }: { min: number; max: number }, fallback: number): number =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

/** Reader settings with every value valid (a missing or unknown value takes the default). */
export function repairReaderSettings(saved: unknown): LanguagesReaderSettingsT {
    const s = (isObject(saved) ? saved : {}) as Partial<Record<keyof LanguagesReaderSettingsT, unknown>>
    const D = DEFAULT_READER_SETTINGS
    return {
        fontSize: inRange(s.fontSize, READER_FONT_SIZE, D.fontSize),
        width: inRange(s.width, READER_WIDTH, D.width),
        translator: oneOf(TRANSLATORS, s.translator, D.translator),
        fontFamily: oneOf([READER_SITE_FONT, ...FONT_FAMILIES], s.fontFamily, D.fontFamily),
        playbackRate: oneOf(PLAYBACK_RATES, s.playbackRate, D.playbackRate),
        autoScroll: typeof s.autoScroll === "boolean" ? s.autoScroll : D.autoScroll,
        lineHeight: oneOf(READER_LINE_HEIGHTS, s.lineHeight, D.lineHeight),
        readerTheme: oneOf(READER_THEMES, s.readerTheme, D.readerTheme),
        translateTo: oneOf<LanguagesReaderSettingsT["translateTo"]>(i18nConfig.locales, s.translateTo, D.translateTo),
        voiceSource: oneOf(VOICE_SOURCES, s.voiceSource, D.voiceSource),
    }
}

export const LANGUAGES_DEFAULTS: LanguagesStorageT = {
    settings: DEFAULT_READER_SETTINGS,
    history: [],
    words: [],
    progress: [],
    activity: [],
    catalogLanguage: null,
    timer: { elapsed: 0, startedAt: null },
    sync: { userId: null, cursor: null, pendingWords: [], pendingProgress: [], deletedWords: [] },
}

/** Turns anything read from the storage (nothing, a hand-edited value...) into valid data. */
export function repairLanguagesData(saved: unknown): LanguagesStorageT {
    const data = (isObject(saved) ? saved : {}) as Partial<Record<keyof LanguagesStorageT, unknown>>
    const timer = (isObject(data.timer) ? data.timer : {}) as Record<string, unknown>
    const sync = (isObject(data.sync) ? data.sync : {}) as Record<string, unknown>
    return {
        settings: repairReaderSettings(data.settings),
        history: list(data.history)
            .filter((item): item is LessonHistoryItemT => isObject(item) && typeof item.id === "number" && typeof item.lang === "string" && typeof item.title === "string")
            .slice(0, LESSONS_HISTORY_LIMIT),
        words: list(data.words)
            .filter((item): item is SavedWordT => isObject(item) && typeof item.key === "string" && typeof item.lang === "string" && typeof item.text === "string")
            .slice(0, SAVED_WORDS_LIMIT)
            .map((item) => ({
                ...item,
                box: Number.isInteger(item.box) ? Math.min(Math.max(item.box, 0), REVIEW_INTERVALS_DAYS.length) : 0,
                due: typeof item.due === "string" && !Number.isNaN(Date.parse(item.due)) ? item.due : item.saved,
            })),
        progress: list(data.progress)
            .filter((item): item is LessonProgressT => isObject(item) && typeof item.key === "string" && typeof item.lessonId === "number" && typeof item.time === "number")
            .slice(0, LESSON_PROGRESS_LIMIT)
            .map((item) => ({ ...item, sentence: Number.isInteger(item.sentence) ? Math.max(item.sentence, 0) : 0 })),
        activity: list(data.activity)
            .filter((item): item is DailyActivityT => isObject(item) && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && Array.isArray(item.lessons))
            .slice(-ACTIVITY_DAYS),
        catalogLanguage: typeof data.catalogLanguage === "string" ? data.catalogLanguage : null,
        timer: {
            elapsed: typeof timer.elapsed === "number" && timer.elapsed >= 0 ? timer.elapsed : 0,
            startedAt: typeof timer.startedAt === "number" && timer.startedAt <= Date.now() ? timer.startedAt : null,
        },
        sync: {
            userId: typeof sync.userId === "number" ? sync.userId : null,
            cursor: typeof sync.cursor === "string" ? sync.cursor : null,
            pendingWords: strings(sync.pendingWords).slice(0, SAVED_WORDS_LIMIT),
            pendingProgress: strings(sync.pendingProgress).slice(0, LESSON_PROGRESS_LIMIT),
            deletedWords: list(sync.deletedWords)
                .filter((item): item is LanguagesStorageT["sync"]["deletedWords"][0] =>
                    isObject(item) && typeof item.key === "string" && typeof item.lang === "string" && typeof item.deleted === "string")
                .slice(0, SAVED_WORDS_LIMIT),
        },
    }
}
