/**
 * Shapes of the LingQ API (only the fields this app reads) and the functions that turn them into the app types.
 * Pure: used by the server route (app/api/lingq) - the client never talks to LingQ directly.
 */
import type { CourseT, LessonSentenceT, LessonSummaryT, LessonT, LessonTokenT } from "../types"

type RawCourseT = {
    id: number; title: string; description?: string | null; level?: string | null; lessonsCount?: number | null
    duration?: number | null; imageUrl?: string | null; originalImageUrl?: string | null; providerName?: string | null
    sharedByName?: string | null; tags?: string[] | null
}
type RawLessonSummaryT = {
    id: number; title: string; duration?: number | null; wordCount?: number | null; uniqueWordCount?: number | null
    audio?: string | null; imageUrl?: string | null
}
type RawTokenT = { text?: string; wordId?: number; whitespace?: string; translation?: Record<string, string | null> | null }
type RawSentenceT = { text: string; index: number; timestamp?: [number, number] | null; tokens: RawTokenT[] }
type RawLessonT = {
    id: number; title: string; description?: string | null; level?: string | null; imageUrl?: string | null
    audioUrl?: string | null; duration?: number | null; collectionId?: number | null; collectionTitle?: string | null
    previousLessonId?: number | null; nextLessonId?: number | null; tokenizedText?: RawSentenceT[][] | null
}

export const toCourse = (raw: RawCourseT): CourseT => ({
    id: raw.id,
    title: raw.title,
    description: (raw.description ?? "").trim(),
    level: raw.level ?? "",
    lessonsCount: raw.lessonsCount ?? 0,
    duration: raw.duration ?? 0,
    imageUrl: raw.imageUrl || raw.originalImageUrl || "",
    providerName: raw.providerName || raw.sharedByName || "",
    tags: raw.tags ?? [],
})

export const toLessonSummary = (raw: RawLessonSummaryT): LessonSummaryT => ({
    id: raw.id,
    title: raw.title,
    duration: raw.duration ?? 0,
    wordCount: raw.wordCount ?? raw.uniqueWordCount ?? 0,
    hasAudio: !!raw.audio,
    imageUrl: raw.imageUrl ?? "",
})

/** LingQ has no Spanish/... translation for every word: fall back to English, then to nothing. */
const pickTranslation = (translation: RawTokenT["translation"], ui: string): string =>
    (translation?.[ui] || translation?.en || "").trim()

const toToken = (raw: RawTokenT, ui: string): LessonTokenT | null => {
    if (raw.whitespace !== undefined) return { kind: "text", text: raw.whitespace }
    if (!raw.text) return null
    return raw.wordId ? { kind: "word", text: raw.text, translation: pickTranslation(raw.translation, ui) } : { kind: "text", text: raw.text }
}

const toSentence = (raw: RawSentenceT, ui: string): LessonSentenceT => ({
    index: raw.index,
    text: raw.text,
    time: Array.isArray(raw.timestamp) && raw.timestamp.length === 2 ? [raw.timestamp[0], raw.timestamp[1]] : null,
    tokens: raw.tokens.map((token) => toToken(token, ui)).filter((token): token is LessonTokenT => token !== null),
})

/** The lesson with the word translations of one interface language only (the raw lesson has ~50 languages per word). */
export const toLesson = (raw: RawLessonT, ui: string): LessonT => ({
    id: raw.id,
    title: raw.title,
    description: (raw.description ?? "").trim(),
    level: raw.level ?? "",
    imageUrl: raw.imageUrl ?? "",
    audioUrl: raw.audioUrl ?? "",
    duration: raw.duration ?? 0,
    courseId: raw.collectionId ?? null,
    courseTitle: raw.collectionTitle ?? "",
    previousLessonId: raw.previousLessonId ?? null,
    nextLessonId: raw.nextLessonId ?? null,
    paragraphs: (raw.tokenizedText ?? []).map((paragraph) => paragraph.map((sentence) => toSentence(sentence, ui))),
})

export type { RawCourseT, RawLessonSummaryT, RawLessonT }
