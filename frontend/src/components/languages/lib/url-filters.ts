import { COURSES_LIMITS } from "../constants/filters"
import type { CoursesFiltersT } from "../types"

/**
 * Catalog filters from the address (/languages?source=lingq&lang=es&level=2&q=cuento&page=3&limit=24); null when the address has none.
 * A language that is not taught here (`isLanguage`) is replaced by the default one.
 */
export const filtersFromSearch = (
    params: URLSearchParams,
    defaults: CoursesFiltersT,
    isLanguage: (value: string) => value is CoursesFiltersT["language"],
): CoursesFiltersT | null => {
    if (!["source", "lang", "level", "q", "page", "limit"].some((key) => params.has(key))) return null
    const lang = params.get("lang") ?? ""
    const level = Number(params.get("level"))
    const page = Number(params.get("page"))
    const limit = Number(params.get("limit"))
    return {
        source: params.get("source") === "lingq" ? "lingq" : "site",
        language: isLanguage(lang) ? lang : defaults.language,
        level: Number.isInteger(level) && level >= 0 && level <= 6 ? level : 0,
        query: (params.get("q") ?? "").trim().slice(0, 100),
        page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
        limit: COURSES_LIMITS.find((item) => item === limit) ?? defaults.limit,
    }
}

/** The address of the filters (only what differs from the site's courses / first page / all levels / no search / the first limit). */
export const filtersToSearch = ({ source, language, level, query, page, limit }: CoursesFiltersT): string => {
    const params = new URLSearchParams({ lang: language })
    if (source !== "site") params.set("source", source)
    if (level) params.set("level", String(level))
    if (query) params.set("q", query)
    if (page > 1) params.set("page", String(page))
    if (limit !== COURSES_LIMITS[0]) params.set("limit", String(limit))
    return params.toString()
}
