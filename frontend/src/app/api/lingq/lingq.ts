import "server-only";
import { toCourse, toLesson, type RawCourseT, type RawLessonT } from "@/components/languages/lib";
import type { CourseT, LessonT } from "@/components/languages/types";

/**
 * LingQ API calls made on the server: by the /api/lingq proxy route and by the
 * languages pages' metadata (titles). The API key never reaches the browser.
 */
const LINGQ = "https://www.lingq.com/api";
const LANG = /^[a-z]{2,4}(-[a-z]{1,4})?$/;
export const LINGQ_ID = /^\d{1,12}$/;
export const HOUR = 60 * 60;

export class LingqError extends Error {
    constructor(public status: number) {
        super(`LingQ responded ${status}`);
    }
}

export async function lingq<T>(path: string, revalidate: number): Promise<T> {
    const key = (process.env.LINGQ_API_KEY ?? "").trim();
    if (!key) throw new LingqError(503);
    const res = await fetch(`${LINGQ}${path}`, {
        headers: { Authorization: `Token ${key}`, Accept: "application/json" },
        next: { revalidate },
    });
    if (!res.ok) throw new LingqError(res.status === 404 ? 404 : 502);
    return res.json() as Promise<T>;
}

/** A LingQ course (lang: a language of the site, id: digits). */
export const getLingqCourse = async (lang: string, id: string): Promise<CourseT> =>
    toCourse(await lingq<RawCourseT>(`/v3/${lang}/collections/${id}/`, HOUR));

/** A LingQ lesson, its translations in the language `ui`. */
export const getLingqLesson = async (lang: string, id: string, ui: string): Promise<LessonT> =>
    toLesson(await lingq<RawLessonT>(`/v3/${lang}/lessons/${id}/`, 24 * HOUR), LANG.test(ui) ? ui : "en");
