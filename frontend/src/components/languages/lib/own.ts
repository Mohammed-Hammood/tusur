/**
 * The site's own courses and lessons (API /languages/...) turned into the same types as LingQ's.
 * Their ids are negative in the app (-id of the API): the pages, the progress, the history and the saved words then
 * tell them from LingQ's (always positive) without any other change.
 */
import type { ContentLanguageT } from "@/components/shared/language-select/languages"
import { wordKey } from "./words"
import type { CourseT, LessonSentenceT, LessonSummaryT, LessonT, LessonTokenT } from "../types"

/** Articles read as lessons: -(1e9 + article id), far from the ids of the own lessons. */
const ARTICLE_OFFSET = 1_000_000_000
export const isArticleLessonId = (id: number | string): boolean => Number(id) <= -ARTICLE_OFFSET
export const articleLessonId = (articleId: number): number => -(ARTICLE_OFFSET + Math.abs(articleId))
export const articleIdOf = (lessonId: number | string): number => -Number(lessonId) - ARTICLE_OFFSET

export const isOwnId = (id: number | string): boolean => Number(id) < 0 && !isArticleLessonId(id)
/** API id -> app id (and back: the same function). */
export const ownId = (id: number): number => -Math.abs(id)
export const apiId = (id: number | string): number => Math.abs(Number(id))

/** The levels of the API (1..6), named like LingQ's ("Beginner 1": translated with `levelKey`). */
const LEVEL_NAMES = ["", "Beginner 1", "Beginner 2", "Intermediate 1", "Intermediate 2", "Advanced 1", "Advanced 2"]

export type ApiOwnCourseT = {
    id: number
    language: ContentLanguageT
    title: string
    description: string
    level: number
    cover: { id: number; title: string; src: string } | null
    author_name: string
    is_public: boolean
    lessons_count: number
    duration: number
}

export type ApiOwnLessonSummaryT = { id: number; position: number; title: string; duration: number; word_count: number; has_audio: boolean }

export type ApiOwnLessonT = ApiOwnLessonSummaryT & {
    description: string
    text: string
    audio_url: string
    course: ApiOwnCourseT
    previous_lesson_id: number | null
    next_lesson_id: number | null
    /** word (lower case) -> translation, for the words that have one saved on the site */
    translations: Record<string, string>
}

/** A translation of a word of a lesson, as the admins edit it. */
export type WordTranslationT = {
    word: string
    translation: string
    /** for this lesson only (it wins over the general translation of the word) */
    only_here: boolean
}

export const toOwnCourse = (raw: ApiOwnCourseT): CourseT => ({
    id: ownId(raw.id),
    title: raw.title,
    description: raw.description.trim(),
    level: LEVEL_NAMES[raw.level] ?? "",
    lessonsCount: raw.lessons_count,
    duration: raw.duration,
    imageUrl: raw.cover?.src ?? "",
    providerName: raw.author_name,
    tags: [],
    own: {
        id: raw.id,
        language: raw.language,
        title: raw.title,
        description: raw.description,
        level: raw.level,
        cover: raw.cover,
        isPublic: raw.is_public,
    },
})

export const toOwnLessonSummary = (raw: ApiOwnLessonSummaryT, imageUrl = ""): LessonSummaryT => ({
    id: ownId(raw.id),
    title: raw.title,
    duration: raw.duration,
    wordCount: raw.word_count,
    hasAudio: raw.has_audio,
    imageUrl,
})

type SegmentT = { segment: string; isWordLike?: boolean }

/** Intl.Segmenter knows where the words and sentences of every language are (Persian, Russian, Chinese...). */
const segment = (text: string, lang: string, granularity: "word" | "sentence"): SegmentT[] => {
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
        return Array.from(new Intl.Segmenter(lang, { granularity }).segment(text))
    }
    // very old browsers: a rough split
    if (granularity === "sentence") return (text.match(/[^.!?؟。]+[.!?؟。]*\s*/g) ?? [text]).map((s) => ({ segment: s }))
    return (text.match(/[\p{L}\p{M}\p{N}'’-]+|[^\p{L}\p{M}\p{N}'’-]+/gu) ?? []).map((s) => ({ segment: s, isWordLike: /[\p{L}\p{N}]/u.test(s) }))
}

type TranslationsT = Record<string, string>

const toTokens = (sentence: string, lang: string, translations: ReadonlyMap<string, string>): LessonTokenT[] =>
    segment(sentence, lang, "word").map(({ segment: text, isWordLike }) =>
        isWordLike ? { kind: "word", text, translation: translations.get(wordKey(text, lang)) ?? "" } : { kind: "text", text })

/**
 * Plain text -> paragraphs (separated by blank lines) -> sentences -> words, with their saved translations.
 * A word without one is translated when it is clicked (see WordToken).
 */
export const tokenizeText = (text: string, lang: string, translations: TranslationsT = {}): LessonSentenceT[][] => {
    const known = new Map(Object.entries(translations))
    let index = 0
    return text
        .replace(/\r\n?/g, "\n")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) =>
            segment(paragraph, lang, "sentence")
                .map(({ segment: sentence }) => sentence)
                .filter((sentence) => sentence.trim())
                .map((sentence) => ({ index: index++, text: sentence.trim(), time: null, tokens: toTokens(sentence, lang, known) })))
}

/** The different words of a text (as they are looked up), in their order; numbers need no translation. */
export const lessonWords = (text: string, lang: string): string[] => [
    ...new Set(
        tokenizeText(text, lang).flat()
            .flatMap((sentence) => sentence.tokens)
            .filter((token) => token.kind === "word" && /\p{L}/u.test(token.text))
            .map((token) => wordKey(token.text, lang)),
    ),
]

export const toOwnLesson = (raw: ApiOwnLessonT): LessonT => ({
    id: ownId(raw.id),
    title: raw.title,
    description: raw.description.trim(),
    level: LEVEL_NAMES[raw.course.level] ?? "",
    imageUrl: raw.course.cover?.src ?? "",
    audioUrl: raw.audio_url,
    duration: raw.duration,
    courseId: ownId(raw.course.id),
    courseTitle: raw.course.title,
    previousLessonId: raw.previous_lesson_id === null ? null : ownId(raw.previous_lesson_id),
    nextLessonId: raw.next_lesson_id === null ? null : ownId(raw.next_lesson_id),
    paragraphs: tokenizeText(raw.text, raw.course.language, raw.translations),
    own: {
        id: raw.id,
        courseId: raw.course.id,
        title: raw.title,
        description: raw.description,
        text: raw.text,
        audioUrl: raw.audio_url,
        duration: raw.duration,
    },
})

/** The markdown of an article as plain text to read: no code, images, links' addresses, html or markup signs. */
export const markdownToText = (markdown: string): string =>
    markdown
        .replace(/\r\n?/g, "\n")
        .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "")
        .replace(/<[^>]+>/g, "")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/^\s{0,3}(#{1,6}|>+|[-*+]|\d+[.)])\s+/gm, "")
        .replace(/^\s*([-*_]\s*){3,}$/gm, "")
        .replace(/^\|?[\s:|-]+\|[\s:|-]*$/gm, "")
        .replace(/\|/g, " ")
        .replace(/(\*\*|__|\*|_|~~|`)(?=\S)([^\n]*?\S)\1/g, "$2")
        .replace(/`/g, "")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim()

export type ArticleForLessonT = {
    id: number; title: string; summary: string; content: string; language: string; cover: { src: string } | null
}

/** An article read in the language reader (headings become paragraphs of their own). */
export const articleToLesson = (article: ArticleForLessonT): LessonT => ({
    id: articleLessonId(article.id),
    title: article.title,
    description: article.summary.trim(),
    level: "",
    imageUrl: article.cover?.src ?? "",
    audioUrl: "",
    duration: 0,
    courseId: null,
    courseTitle: "",
    previousLessonId: null,
    nextLessonId: null,
    paragraphs: tokenizeText(markdownToText(article.content).replace(/\n(?!\n)/g, "\n\n"), article.language),
    articleId: article.id,
})
