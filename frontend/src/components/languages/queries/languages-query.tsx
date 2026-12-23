"use client"
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { isArticleLessonId, isOwnId } from "../lib/own"
import type { CourseT, CoursesFiltersT, LessonT } from "../types"
import {
    fetchCourse,
    fetchCourses,
    fetchLesson,
    fetchArticleLesson,
    fetchLessons,
    fetchOwnCourse,
    fetchOwnCourses,
    fetchOwnLesson,
    fetchOwnLessons,
    fetchWordTranslations,
    LanguagesUrls,
    OwnLanguagesUrls,
} from "./languages-api"

const HOUR = 60 * 60 * 1000
/** The site's own content changes when an admin edits it: it is not kept as long as LingQ's. */
const OWN_STALE = 60 * 1000

/** LingQ's catalog (asked only when it is the chosen source): the previous page stays on screen while the next one loads. */
export const useCourses = (filters: CoursesFiltersT) =>
    useQuery({
        queryKey: [LanguagesUrls.courses(filters)],
        queryFn: fetchCourses,
        enabled: filters.source === "lingq",
        staleTime: HOUR,
        placeholderData: keepPreviousData,
    })

/** The site's own courses of the language (asked only when they are the chosen source), page by page. */
export const useOwnCourses = (filters: CoursesFiltersT) => {
    const { token, isAdmin } = useAuth()
    const url = OwnLanguagesUrls.courses(filters)
    return useQuery({
        queryKey: ["own-courses", url, isAdmin],
        queryFn: ({ signal }) => fetchOwnCourses(url, token, signal),
        enabled: filters.source === "site",
        staleTime: OWN_STALE,
        placeholderData: keepPreviousData,
    })
}

/** A course: LingQ's (positive id) or one of the site (negative id). */
export const useCourse = (lang: string, id: string) => {
    const { token, isAdmin } = useAuth()
    const own = isOwnId(id)
    const url = LanguagesUrls.course(lang, id)
    return useQuery<CourseT>({
        queryKey: own ? ["own-course", id, isAdmin] : [url],
        queryFn: ({ signal }) => (own ? fetchOwnCourse(id, token, signal) : fetchCourse({ queryKey: [url], signal })),
        staleTime: own ? OWN_STALE : HOUR,
    })
}

/** Lessons of a course, page by page ("Show more"). */
export const useCourseLessons = (lang: string, id: string) => {
    const { token, isAdmin } = useAuth()
    const own = isOwnId(id)
    return useInfiniteQuery({
        queryKey: own ? ["own-lessons", id, isAdmin] : ["lingq-lessons", lang, id],
        queryFn: ({ pageParam, signal }) =>
            own ? fetchOwnLessons(id, pageParam, token, signal) : fetchLessons(LanguagesUrls.lessons(lang, id, pageParam), signal),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (last.hasNext ? pages.length + 1 : undefined),
        staleTime: own ? OWN_STALE : HOUR,
    })
}

/** The query of one lesson (also used to download the next lesson in advance). */
export const lessonQuery = (lang: string, id: string | number, ui: string, token: string | null, isAdmin: boolean) => {
    const url = LanguagesUrls.lesson(lang, id, ui)
    if (isArticleLessonId(id)) {
        return {
            queryKey: ["article-lesson", String(id), isAdmin],
            queryFn: ({ signal }: { signal?: AbortSignal }): Promise<LessonT> => fetchArticleLesson(id, token, signal),
            staleTime: OWN_STALE,
        }
    }
    const own = isOwnId(id)
    return {
        queryKey: own ? ["own-lesson", String(id), ui, isAdmin] : [url],
        queryFn: ({ signal }: { signal?: AbortSignal }): Promise<LessonT> =>
            own ? fetchOwnLesson(id, ui, token, signal) : fetchLesson({ queryKey: [url], signal: signal ?? new AbortController().signal }),
        staleTime: own ? OWN_STALE : 24 * HOUR,
    }
}

/** One lesson, with the word translations in the interface language (the saved ones). */
export const useLesson = (lang: string, id: string, ui: string) => {
    const { token, isAdmin } = useAuth()
    return useQuery(lessonQuery(lang, id, ui, token, isAdmin))
}

/** The saved translations of the words of a lesson into `target` (admins; `lessonId`: the id of the API). */
export const useWordTranslations = (lessonId: number, target: string) => {
    const { token } = useAuth()
    return useQuery({
        queryKey: ["word-translations", lessonId, target],
        queryFn: ({ signal }) => fetchWordTranslations(lessonId, target, token, signal),
        // always what is saved now: it is edited from here
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
    })
}

/** After an admin changed a course or a lesson: everything of the site's courses reloads. */
export const useOwnCoursesCache = () => {
    const queryClient = useQueryClient()
    return () =>
        Promise.all(["own-courses", "own-course", "own-lessons", "own-lesson", "word-translations"].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
}
