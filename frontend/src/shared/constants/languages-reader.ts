import { SITE_FONT } from "./fonts"
import type { LanguagesReaderSettingsT, TranslatorT, VoiceSourceT } from "@/shared/types";

/** Limits of the reader settings of the languages app (used by Visitor and by the settings card). */
export const READER_FONT_SIZE = { min: 14, max: 32, step: 2 } as const
export const READER_WIDTH = { min: 560, max: 1400, step: 80 } as const
export const LESSONS_HISTORY_LIMIT = 20
/** Sentence translations kept on the device (oldest are dropped). */
export const SENTENCE_TRANSLATIONS_LIMIT = 300
/** Words kept in "My words" (oldest are dropped). */
export const SAVED_WORDS_LIMIT = 1000
/**
 * Spaced repetition of "My words": after "I know it" a word comes back in 1, 3, 7, 14 and then 30 days;
 * after "Again" it comes back at once (box 0).
 */
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const
/** Lessons whose position / "finished" is kept. */
export const LESSON_PROGRESS_LIMIT = 1000
/** Days of activity kept for the streak and the stats. */
export const ACTIVITY_DAYS = 90
/** Line heights of the lesson text. */
export const READER_LINE_HEIGHTS = [1.6, 2, 2.4] as const
export const READER_THEMES = ["default", "sepia", "dark"] as const
/** Speeds of the lesson audio. */
export const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5] as const
/** Reader font: "site" keeps the font of the site settings. */
export const READER_SITE_FONT = SITE_FONT
export const TRANSLATORS: TranslatorT[] = ["google", "mymemory", "deepl"]

export const DEFAULT_READER_SETTINGS: LanguagesReaderSettingsT = { fontSize: 18, width: 900, translator: "google", fontFamily: READER_SITE_FONT, playbackRate: 1, autoScroll: true, lineHeight: 2, readerTheme: "default", translateTo: null, voiceSource: "online" }

/** Who reads words and sentences aloud (reader settings). The device also reads the languages the chosen voice does not have. */
export const VOICE_SOURCES: VoiceSourceT[] = ["online", "google", "piper", "device"]
