import type { ContentLanguageT } from "@/components/shared/language-select/languages"
import type { DailyActivityT, LanguagesReaderSettingsT, LanguagesSyncT, LessonHistoryItemT, LessonProgressT, SavedWordT, StudyTimerT } from "@/shared/types"

/** A course (LingQ "collection") in the catalog. */
export type CourseT = {
    id: number
    title: string
    description: string
    level: string
    lessonsCount: number
    /** seconds */
    duration: number
    imageUrl: string
    providerName: string
    tags: string[]
    /** Only for a course of the site (its id is then negative: -id of the API): what the edit form needs. */
    own?: OwnCourseT
}

/** A course written on the site (API /languages/courses), as the edit form needs it. */
export type OwnCourseT = {
    /** the id in the API (positive) */
    id: number
    language: ContentLanguageT
    title: string
    description: string
    /** 0 = none, 1..6 = Beginner 1 .. Advanced 2 */
    level: number
    cover: { id: number; title: string; src: string } | null
    isPublic: boolean
}

/** A lesson written on the site, as the edit form needs it. */
export type OwnLessonT = {
    /** the id in the API (positive) */
    id: number
    courseId: number
    title: string
    description: string
    text: string
    audioUrl: string
    /** seconds */
    duration: number
}

export type CoursesPageT = { courses: CourseT[]; hasNext: boolean; hasPrevious: boolean }

/** A lesson in the list of a course. */
export type LessonSummaryT = {
    id: number
    title: string
    /** seconds */
    duration: number
    wordCount: number
    hasAudio: boolean
    imageUrl: string
}

export type LessonsPageT = { lessons: LessonSummaryT[]; count: number; hasNext: boolean }

/** A word of a sentence (with its translation into the interface language) or the text between words. */
export type LessonTokenT =
    | { kind: "word"; text: string; translation: string }
    | { kind: "text"; text: string }

export type LessonSentenceT = {
    index: number
    text: string
    /** [start, end] in seconds of the audio, when the lesson has one */
    time: [number, number] | null
    tokens: LessonTokenT[]
}

export type LessonT = {
    id: number
    title: string
    description: string
    level: string
    imageUrl: string
    audioUrl: string
    /** seconds */
    duration: number
    courseId: number | null
    courseTitle: string
    previousLessonId: number | null
    nextLessonId: number | null
    /** paragraphs -> sentences */
    paragraphs: LessonSentenceT[][]
    /** Only for a lesson of the site's own courses (its id is then negative). */
    own?: OwnLessonT
    /** An article read as a lesson: its id in the articles app. */
    articleId?: number
}

/** Whose courses the catalog shows: the site's own or LingQ's (never both). */
export type CoursesSourceT = "site" | "lingq"

export type CoursesFiltersT = {
    source: CoursesSourceT
    /** code of the language that is learned ("es"): one of the languages of the site */
    language: ContentLanguageT
    /** 0 = all, 1..6 = Beginner 1 .. Advanced 2 */
    level: number
    query: string
    page: number
    /** courses per page: one of COURSES_LIMITS */
    limit: number
}

/** What the languages app saves on this device (under `wot:languages`). */
export type LanguagesStorageT = {
    settings: LanguagesReaderSettingsT
    history: LessonHistoryItemT[]
    /** newest first, at most SAVED_WORDS_LIMIT */
    words: SavedWordT[]
    /** newest first, at most LESSON_PROGRESS_LIMIT */
    progress: LessonProgressT[]
    /** oldest first, the last ACTIVITY_DAYS days */
    activity: DailyActivityT[]
    /** language of the catalog the last time (null: never chosen) */
    catalogLanguage: string | null
    /** study timer of the lesson page */
    timer: StudyTimerT
    /** sync of the words and the progress with the account (logged in users) */
    sync: LanguagesSyncT
}
