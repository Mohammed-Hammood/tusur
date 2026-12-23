import type { CoursesFiltersT, CoursesSourceT } from "../types"

/** LingQ levels: the number is sent to the API, the key is in languages.json. */
export const COURSE_LEVELS = [
    { value: 1, key: "level_beginner_1" },
    { value: 2, key: "level_beginner_2" },
    { value: 3, key: "level_intermediate_1" },
    { value: 4, key: "level_intermediate_2" },
    { value: 5, key: "level_advanced_1" },
    { value: 6, key: "level_advanced_2" },
] as const

/** The choices of the "Courses from" filter (the keys are in languages.json). */
export const COURSE_SOURCES: { value: CoursesSourceT; key: string }[] = [
    { value: "site", key: "own_courses_title" },
    { value: "lingq", key: "lingq_courses_title" },
]

/** Courses per page (multiples of the columns of the grid); the first is the default. */
export const COURSES_LIMITS = [12, 24, 48] as const

/** The first learned language: Persian for visitors who read the site in English, Spanish for the other interface languages. */
export const defaultCoursesFilters = (uiLanguage: LocaleT): CoursesFiltersT => ({
    source: "site",
    language: uiLanguage === "en" ? "fa" : "es",
    level: 0,
    query: "",
    page: 1,
    limit: COURSES_LIMITS[0],
})

export const LESSONS_PAGE_SIZE = 50
