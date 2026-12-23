import type { MetadataRoute } from "next"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants/endpoints"
import { sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { isContentLanguage } from "@/components/shared/language-select/languages"
import { ownId } from "@/components/languages/lib/own"

/**
 * The language courses for search engines: /sitemaps/languages/sitemap.xml (robots.txt lists it). The languages
 * page, then every public course of the site and its lessons, each in every language of the site (their pages use
 * the negative id: -<id in the API>).
 * LingQ's courses are left out: their texts are LingQ's, not the site's, and its catalogue is not ours to list.
 * Articles read as lessons are left out too: the articles sitemap already lists them.
 */
/** Read again once a day. */
export const revalidate = 86_400

type SitemapCourseT = { id: number; language: string; updated_at: string; lessons: { id: number; updated_at: string }[] }

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const page: MetadataRoute.Sitemap[number] = { ...sitemapEntry(AppRoutes.languages), changeFrequency: "weekly", priority: 0.8 }
    let courses: SitemapCourseT[]
    try {
        courses = (await request<{ courses: SitemapCourseT[] }>(Endpoints.languagesCoursesSitemap, { next: { revalidate } })).courses
    } catch {
        // the API cannot be reached (a build without it): the languages page only, filled when the API answers
        return [page]
    }
    return [
        page,
        ...courses.filter((course) => isContentLanguage(course.language)).flatMap((course) => [
            {
                ...sitemapEntry(AppRoutes.language_course({ lang: course.language, course_id: ownId(course.id) })),
                lastModified: course.updated_at,
            },
            ...course.lessons.map((lesson) => ({
                ...sitemapEntry(AppRoutes.language_lesson({ lang: course.language, lesson_id: ownId(lesson.id) })),
                lastModified: lesson.updated_at,
            })),
        ]),
    ]
}
