import { request, type QueryCtx } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { LESSONS_PAGE_SIZE } from "../constants"
import { apiId, articleIdOf, articleToLesson, type ArticleForLessonT, toOwnCourse, toOwnLesson, toOwnLessonSummary, type ApiOwnCourseT, type ApiOwnLessonSummaryT, type ApiOwnLessonT, type WordTranslationT } from "../lib/own"
import type { CourseT, CoursesFiltersT, CoursesPageT, LessonsPageT, LessonT } from "../types"

/** Paths of the server proxy (app/api/lingq): the LingQ key stays on the server. */
const API = "/api/lingq"

export const LanguagesUrls = {
    courses: ({ language, level, query, page, limit }: CoursesFiltersT) => {
        const qs = new URLSearchParams({ page: String(page), limit: String(limit) })
        if (level) qs.set("level", String(level))
        if (query) qs.set("query", query)
        return `${API}/${encodeURIComponent(language)}/courses?${qs}`
    },
    course: (lang: string, id: string | number) => `${API}/${encodeURIComponent(lang)}/courses/${id}`,
    lessons: (lang: string, id: string | number, page: number) => `${API}/${encodeURIComponent(lang)}/courses/${id}/lessons?page=${page}`,
    lesson: (lang: string, id: string | number, ui: string) => `${API}/${encodeURIComponent(lang)}/lessons/${id}?ui=${encodeURIComponent(ui)}`,
}

export const fetchCourses = ({ queryKey, signal }: QueryCtx) => request<CoursesPageT>(queryKey[0], { signal })

export const fetchCourse = ({ queryKey, signal }: QueryCtx) =>
    request<{ course: CourseT }>(queryKey[0], { signal }).then((data) => data.course)

export const fetchLessons = (url: string, signal?: AbortSignal) => request<LessonsPageT>(url, { signal })

export const fetchLesson = ({ queryKey, signal }: QueryCtx) =>
    request<{ lesson: LessonT }>(queryKey[0], { signal }).then((data) => data.lesson)

// --- The site's own courses (negative ids in the app, see lib/own.ts) ---

type PageT<T> = { items: T[]; count: number }
export type OwnCoursesPageT = { courses: CourseT[]; count: number }

export const OwnLanguagesUrls = {
    courses: ({ language, level, query, page, limit }: CoursesFiltersT) => {
        const qs = new URLSearchParams({ language, page: String(page), limit: String(limit) })
        if (level) qs.set("level", String(level))
        if (query) qs.set("query", query)
        return `${Endpoints.languagesCourses}?${qs}`
    },
    course: (id: string | number) => Endpoints.languagesCourse(apiId(id)),
    lessons: (id: string | number, page: number) => `${Endpoints.languagesCourseLessons(apiId(id))}?page=${page}&limit=${LESSONS_PAGE_SIZE}`,
    lesson: (id: string | number, ui: string) => `${Endpoints.languagesLesson(apiId(id))}?ui=${encodeURIComponent(ui)}`,
}

/** The token is sent so that admins also get the drafts. */
export const fetchOwnCourses = (url: string, token: string | null, signal?: AbortSignal) =>
    request<PageT<ApiOwnCourseT>>(url, { signal, token }).then((data): OwnCoursesPageT => ({ courses: data.items.map(toOwnCourse), count: data.count }))

export const fetchOwnCourse = (id: string | number, token: string | null, signal?: AbortSignal) =>
    request<ApiOwnCourseT>(OwnLanguagesUrls.course(id), { signal, token }).then(toOwnCourse)

export const fetchOwnLessons = (id: string | number, page: number, token: string | null, signal?: AbortSignal): Promise<LessonsPageT> =>
    request<PageT<ApiOwnLessonSummaryT>>(OwnLanguagesUrls.lessons(id, page), { signal, token }).then((data) => ({
        lessons: data.items.map((item) => toOwnLessonSummary(item)),
        count: data.count,
        hasNext: page * LESSONS_PAGE_SIZE < data.count,
    }))

export const fetchOwnLesson = (id: string | number, ui: string, token: string | null, signal?: AbortSignal) =>
    request<ApiOwnLessonT>(OwnLanguagesUrls.lesson(id, ui), { signal, token }).then(toOwnLesson)

// --- Writing them (admins) ---

export type OwnCourseInputT = { language: string; title: string; description: string; level: number; cover_id: number | null; is_public: boolean }
export type OwnLessonInputT = { title: string; description: string; text: string; audio_url: string; duration: number }

export const saveOwnCourse = (id: number | null, input: OwnCourseInputT, token: string | null) =>
    request<ApiOwnCourseT>(id ? Endpoints.languagesCourse(id) : Endpoints.languagesCourses, { method: id ? "PATCH" : "POST", body: input, token })
        .then(toOwnCourse)

export const deleteOwnCourse = (id: number, token: string | null) =>
    request<void>(Endpoints.languagesCourse(id), { method: "DELETE", token })

export const saveOwnLesson = (courseId: number, id: number | null, input: OwnLessonInputT, token: string | null) =>
    request<ApiOwnLessonT>(id ? Endpoints.languagesLesson(id) : Endpoints.languagesCourseLessons(courseId), { method: id ? "PATCH" : "POST", body: input, token })
        .then(toOwnLesson)

export const deleteOwnLesson = (id: number, token: string | null) =>
    request<void>(Endpoints.languagesLesson(id), { method: "DELETE", token })

// --- The translations of the words of a lesson (admins; `lessonId` is the id of the API) ---

/** The most words the API takes in one request. */
const TRANSLATIONS_PER_REQUEST = 1000

export const fetchWordTranslations = (lessonId: number, target: string, token: string | null, signal?: AbortSignal) =>
    request<WordTranslationT[]>(`${Endpoints.languagesLessonTranslations(lessonId)}?target=${target}`, { signal, token })

/** Saves the given words (the others stay). `onlyMissing`: the words that already have a translation keep it. */
export const saveWordTranslations = async (lessonId: number, target: string, words: WordTranslationT[], token: string | null, onlyMissing = false): Promise<void> => {
    for (let i = 0; i < words.length; i += TRANSLATIONS_PER_REQUEST) {
        await request<WordTranslationT[]>(Endpoints.languagesLessonTranslations(lessonId), {
            method: "PUT", body: { target, words: words.slice(i, i + TRANSLATIONS_PER_REQUEST), only_missing: onlyMissing }, token,
        })
    }
}

/** An article read as a lesson (with the token admins also get the drafts). */
export const fetchArticleLesson = (id: string | number, token: string | null, signal?: AbortSignal) =>
    request<ArticleForLessonT>(Endpoints.article(articleIdOf(id)), { signal, token }).then(articleToLesson)
