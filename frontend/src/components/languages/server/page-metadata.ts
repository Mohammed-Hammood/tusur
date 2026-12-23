import "server-only";
import type { Metadata } from "next";
import { AppRoutes } from "@/shared/routes";
import { pageAlternates } from "@/shared/lib/site-url";
import { isContentLanguage } from "@/components/shared/language-select/languages";
import { getLingqCourse, getLingqLesson, LINGQ_ID } from "@/app/api/lingq/lingq";
import { fetchArticleLesson, fetchOwnCourse, fetchOwnLesson } from "../queries/languages-api";
import { isArticleLessonId, isOwnId } from "../lib/own";
import type { CourseT, LessonT } from "../types";

/** Description length for search results. */
const DESCRIPTION_LENGTH = 160;

const shorten = (value: string): string | undefined => {
    const text = value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (!text) return undefined;
    return text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1).trimEnd()}…` : text;
};

/** An id the pages accept: a LingQ id (digits) or a site/article id (a negative integer). */
const isPageId = (id: string): boolean => LINGQ_ID.test(id) || /^-\d{1,15}$/.test(id);

/** A course page: the course's title and description, and its own address in every language. */
export async function courseMetadata(locale: string, lang: string, id: string): Promise<Metadata> {
    if (!isContentLanguage(lang) || !isPageId(id)) return {};
    const alternates = pageAlternates(locale, AppRoutes.language_course({ lang, course_id: id }));
    try {
        // Without a token: only what every visitor sees (a draft course keeps the default title).
        const course: CourseT = isOwnId(id) ? await fetchOwnCourse(id, null) : await getLingqCourse(lang, id);
        return {
            title: course.title,
            description: shorten(course.description),
            openGraph: { images: course.imageUrl ? [course.imageUrl] : [] },
            alternates,
        };
    } catch {
        return { alternates };
    }
}

/** A lesson page: "Lesson · Course", the lesson's description, and its own address in every language. */
export async function lessonMetadata(locale: string, lang: string, id: string): Promise<Metadata> {
    if (!isContentLanguage(lang) || !isPageId(id)) return {};
    const alternates = pageAlternates(locale, AppRoutes.language_lesson({ lang, lesson_id: id }));
    try {
        const lesson: LessonT = isArticleLessonId(id)
            ? await fetchArticleLesson(id, null)
            : isOwnId(id)
              ? await fetchOwnLesson(id, locale, null)
              : await getLingqLesson(lang, id, locale);
        const course = lesson.courseTitle.trim();
        return {
            title: course && course !== lesson.title ? `${lesson.title} · ${course}` : lesson.title,
            description: shorten(lesson.description),
            openGraph: { images: lesson.imageUrl ? [lesson.imageUrl] : [] },
            alternates,
        };
    } catch {
        return { alternates };
    }
}
