/** Translators of the lesson sentences. "google" and "mymemory" are free and called from the browser;
 * "deepl" needs an API key and goes through the server (app/api/translate). */
export type TranslatorT = "google" | "mymemory" | "deepl"

/** Reader settings of the languages app (saved on this device). */
export type LanguagesReaderSettingsT = {
    /** px */
    fontSize: number
    /** px, max width of the lesson text */
    width: number
    translator: TranslatorT
    /** "site" = the font of the site settings, otherwise one of FONT_FAMILIES */
    fontFamily: string
    /** speed of the lesson audio (one of PLAYBACK_RATES) */
    playbackRate: number
    /** keep the sentence that is being played in view */
    autoScroll: boolean
    /** line height of the lesson text (one of READER_LINE_HEIGHTS) */
    lineHeight: number
    /** colors of the lesson text area */
    readerTheme: ReaderThemeT
    /** language the sentences are translated to; null = the interface language */
    translateTo: LocaleT | null
    /** who reads words and sentences aloud */
    voiceSource: VoiceSourceT
}

/** "online": Google or Piper, whichever has the language; "google" / "piper": only that one; "device": the device's voices */
export type VoiceSourceT = "online" | "google" | "piper" | "device"

export type ReaderThemeT = "default" | "sepia" | "dark"

/** Where the visitor stopped in a lesson ("Continue from 0:42") and whether it was finished. */
export type LessonProgressT = {
    /** lang|lessonId */
    key: string
    lang: string
    lessonId: number
    courseId: number | null
    /** seconds of the audio */
    time: number
    /** a lesson without audio: index of the sentence that was reached */
    sentence: number
    /** the audio reached the end, or the visitor said so (a lesson without audio) */
    finished: boolean
    /** ISO date */
    updated: string
}

/** What was done on one day (local date), for the streak and the stats. */
export type DailyActivityT = {
    /** YYYY-MM-DD, local time */
    date: string
    /** ids of the lessons opened that day (each counted once) */
    lessons: number[]
    /** seconds of audio listened */
    seconds: number
    /** words saved */
    words: number
    /** flashcards answered */
    reviews: number
}

/** A word the visitor saved from a lesson (the "My words" list). */
export type SavedWordT = {
    /** lang|word in lower case: one entry per word and language */
    key: string
    /** learned language ("es") */
    lang: string
    /** the word as it was in the text ("Hola") */
    text: string
    translation: string
    /** the sentence it was saved from (context) */
    sentence: string
    lessonId: number
    lessonTitle: string
    /** ISO date */
    saved: string
    /** review stage (0 = new / missed .. REVIEW_INTERVALS_DAYS.length = learned); see Visitor.reviewWord */
    box: number
    /** ISO date of the next review */
    due: string
    /** ISO date of the last change (save or review): the newest change wins when the devices of an account sync */
    updated?: string
}

/** What the device knows about the sync of its saved words and lesson progress with the account. */
export type LanguagesSyncT = {
    /** The account these words and this progress belong to (null: never synced). */
    userId: number | null
    /** `server_time` of the last sync: the next one asks for the changes since then. */
    cursor: string | null
    /** Keys of the words / lessons changed on this device since the last sync. */
    pendingWords: string[]
    pendingProgress: string[]
    /** Words deleted on this device since the last sync. */
    deletedWords: { key: string; lang: string; deleted: string }[]
}

/** A lesson the visitor opened (newest first). */
export type LessonHistoryItemT = {
    /** lesson id */
    id: number
    /** learned language ("es") */
    lang: string
    title: string
    courseTitle: string
    imageUrl: string
    /** ISO date of the last opening */
    opened: string
    /** course of the lesson (null for an old history item) */
    courseId?: number | null
}


/** Stopwatch of the lesson page, kept on the device (also while running: it goes on after a reload). */
export type StudyTimerT = {
    /** ms counted before the last start */
    elapsed: number
    /** Date.now() of the last start; null = stopped */
    startedAt: number | null
}
