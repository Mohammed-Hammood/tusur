import { NextRequest, NextResponse } from "next/server";
import { isContentLanguage } from "@/components/shared/language-select/languages";
import { COURSES_LIMITS, LESSONS_PAGE_SIZE } from "@/components/languages/constants";
import { toCourse, toLessonSummary, type RawCourseT, type RawLessonSummaryT } from "@/components/languages/lib";
import { getLingqCourse, getLingqLesson, HOUR, lingq, LingqError, LINGQ_ID as ID } from "../lingq";

/**
 * Server proxy of the LingQ API for the languages app.
 * - The API key (LINGQ_API_KEY) never reaches the browser, and LingQ does not allow browser requests (no CORS).
 * - Only these read-only paths are forwarded:
 *     /api/lingq/{lang}/courses?level=&query=&page=&limit=
 *     /api/lingq/{lang}/courses/{id}
 *     /api/lingq/{lang}/courses/{id}/lessons?page=
 *     /api/lingq/{lang}/lessons/{id}?ui=
 *   {lang}: one of the languages of the site.
 * - Responses are reshaped to the app types (see components/languages/lib/lingq.ts) and cached.
 */
const intParam = (value: string | null, min: number, max: number, fallback: number): number => {
    const n = Number(value);
    return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

const json = (data: unknown, maxAge: number) =>
    NextResponse.json(data, { headers: { "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge}` } });

type Page<T> = { results: T[]; next: string | null; previous: string | null; count?: number };

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    const search = req.nextUrl.searchParams;

    try {
        const [lang, kind, id, sub] = path;
        if (!lang || !isContentLanguage(lang)) return NextResponse.json({ error: "bad_language" }, { status: 400 });

        // /{lang}/courses
        if (kind === "courses" && path.length === 2) {
            const page = intParam(search.get("page"), 1, 500, 1);
            const level = intParam(search.get("level"), 0, 6, 0);
            const limit = COURSES_LIMITS.find((item) => String(item) === search.get("limit")) ?? COURSES_LIMITS[0];
            const query = (search.get("query") ?? "").trim().slice(0, 100);
            const qs = new URLSearchParams({ type: "collection", sortBy: "mostLiked", page: String(page), page_size: String(limit) });
            if (level) qs.set("level", String(level));
            if (query) qs.set("q", query);
            const data = await lingq<Page<RawCourseT>>(`/v3/${lang}/search/?${qs}`, HOUR);
            return json({ courses: data.results.map(toCourse), hasNext: !!data.next, hasPrevious: !!data.previous }, HOUR);
        }

        // /{lang}/courses/{id}
        if (kind === "courses" && id && ID.test(id) && path.length === 3) {
            return json({ course: await getLingqCourse(lang, id) }, HOUR);
        }

        // /{lang}/courses/{id}/lessons
        if (kind === "courses" && id && ID.test(id) && sub === "lessons" && path.length === 4) {
            const page = intParam(search.get("page"), 1, 200, 1);
            const data = await lingq<Page<RawLessonSummaryT>>(`/v3/${lang}/collections/${id}/lessons/?page=${page}&page_size=${LESSONS_PAGE_SIZE}`, HOUR);
            return json({ lessons: data.results.map(toLessonSummary), count: data.count ?? data.results.length, hasNext: !!data.next }, HOUR);
        }

        // /{lang}/lessons/{id}
        if (kind === "lessons" && id && ID.test(id) && path.length === 3) {
            const ui = (search.get("ui") ?? "en").toLowerCase();
            return json({ lesson: await getLingqLesson(lang, id, ui) }, 24 * HOUR);
        }

        return NextResponse.json({ error: "not_found" }, { status: 404 });
    } catch (error) {
        const status = error instanceof LingqError ? error.status : 502;
        if (!(error instanceof LingqError)) console.error("LingQ proxy failed:", error);
        const code = status === 503 ? "not_configured" : status === 404 ? "not_found" : "lingq_unavailable";
        return NextResponse.json({ error: code }, { status });
    }
}
