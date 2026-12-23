"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { Suspense, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { ContinueReading, CourseCard, CourseCardSkeleton, CourseFormModal, CoursesFilters, LearningStats, LessonsHistory, SavedWords, useCourses, useOwnCourses } from "@/components/languages"
import { useAuth } from "@/components/shared/hooks"
import { AppRoutes } from "@/shared/routes"
import { RiAddLine } from "react-icons/ri"
import { filtersFromSearch, filtersToSearch } from "@/components/languages/lib"
import { defaultCoursesFilters } from "@/components/languages/constants"
import { useCoursesFiltersStore, useReaderStore } from "@/components/languages/store"
import { ApiError } from "@/shared/api/request"
import { isContentLanguage } from "@/components/shared/language-select"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/** useSearchParams needs a Suspense boundary (the page is otherwise rendered statically). */
export default function LanguagesPage() {
    return (
        <Suspense>
            <LanguagesCatalog />
        </Suspense>
    )
}

/** Catalog of courses, the site's own or LingQ's: choose the source, a language and a level, then open a course. */
function LanguagesCatalog() {
    const { t, i18n } = useTranslation("languages")
    const storedFilters = useCoursesFiltersStore((state) => state.filters)
    const initFilters = useCoursesFiltersStore((state) => state.initFilters)
    const replaceFilters = useCoursesFiltersStore((state) => state.replaceFilters)
    const updateFilters = useCoursesFiltersStore((state) => state.updateFilters)
    const setFiltersPage = useCoursesFiltersStore((state) => state.setPage)
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const search = searchParams.toString()

    // the address wins (a shared link, back / forward); without filters in it: the store, else the remembered language
    useEffect(() => {
        const fromUrl = filtersFromSearch(new URLSearchParams(search), defaultCoursesFilters(i18n.language as LocaleT), isContentLanguage)
        const current = useCoursesFiltersStore.getState().filters
        if (fromUrl && (!current || filtersToSearch(fromUrl) !== filtersToSearch(current))) replaceFilters(fromUrl)
        else if (!fromUrl) initFilters(i18n.language as LocaleT)
    }, [search, i18n.language, initFilters, replaceFilters])

    // ...and the address follows the filters (replace: no history entry for every click)
    useEffect(() => {
        if (!storedFilters) return
        const next = filtersToSearch(storedFilters)
        if (next !== search) router.replace(`${pathname}?${next}`, { scroll: false })
        // only when the filters change: a new address is handled by the effect above
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storedFilters])
    // the lessons history is saved on the device: read it on the client
    const loadReader = useReaderStore((state) => state.load)
    useEffect(() => loadReader(), [loadReader])
    const filters = storedFilters ?? defaultCoursesFilters(i18n.language as LocaleT)
    // one source at a time: the other query is not sent
    const isSite = filters.source === "site"
    const lingqQuery = useCourses(filters)
    const siteQuery = useOwnCourses(filters)
    const { isLoading, isFetching, isError, error, refetch } = isSite ? siteQuery : lingqQuery
    const courses = (isSite ? siteQuery.data : lingqQuery.data)?.courses ?? []
    const { isAdmin } = useAuth()
    const [addCourseOpen, setAddCourseOpen] = useState(false)
    const notConfigured = !isSite && error instanceof ApiError && error.status === 503

    // The site's API gives the exact number. LingQ's search tells only whether there is a next page, not how many courses there are:
    // the total grows by one page while there are more ("next" / "last" go one page further),
    // and is exact on the last page.
    const totalCount = isSite
        ? siteQuery.data?.count ?? 0
        : !lingqQuery.data
            ? 0
            : lingqQuery.data.hasNext
                ? (filters.page + 1) * filters.limit
                : (filters.page - 1) * filters.limit + courses.length

    const setPage = (page: number) => {
        setFiltersPage(page)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const pagination = totalCount > filters.limit && (
        <Pagination
            page={filters.page}
            limit={filters.limit}
            totalCount={totalCount}
            setPage={setPage}
            disabled={isFetching}
        />
    )

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="language">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        {isAdmin && (
                            <Button type="button" variant="outline" size="sm" className="mt-2 gap-1.5 self-start" onClick={() => setAddCourseOpen(true)}>
                                <RiAddLine aria-hidden /> {t("own_course_add")}
                            </Button>
                        )}
                    </SideCard>
                    <ContinueReading lang={filters.language} />
                    <CoursesFilters
                        filters={filters}
                        coursesCount={totalCount}
                        disabled={isFetching}
                    />
                    <LearningStats />
                    <SavedWords lang={filters.language} />
                    <LessonsHistory lang={filters.language} />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-col gap-3" aria-busy={isFetching}>
                    {pagination}
                    {isLoading ? (
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
                            {Array.from({ length: 6 }, (_, i) => <CourseCardSkeleton key={i} />)}
                        </div>
                    ) : isError ? (
                        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-8 text-center text-card-foreground">
                            <p className="font-medium">{t(notConfigured ? "not_configured" : "error_title")}</p>
                            {!notConfigured && <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>}
                        </div>
                    ) : courses.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-8 text-center text-card-foreground">
                            <p className="font-medium">{t("courses_empty")}</p>
                            <p className="text-sm text-muted-foreground">{t("courses_empty_hint")}</p>
                            {isSite && (
                                <Button variant="secondary" onClick={() => updateFilters({ source: "lingq" })}>{t("show_lingq_courses")}</Button>
                            )}
                        </div>
                    ) : (
                        <div className={`grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
                            {courses.map((course) => <CourseCard key={course.id} course={course} language={filters.language} />)}
                        </div>
                    )}

                    {pagination}

                    {!isSite && <p className="text-center text-xs text-muted-foreground">{t("source")}</p>}
                </section>
            </SideLayout>
            <CourseFormModal
                open={addCourseOpen}
                onClose={() => setAddCourseOpen(false)}
                language={filters.language}
                onSaved={(course) => router.push(AppRoutes.language_course({ lang: course.own?.language ?? filters.language, course_id: course.id }))}
            />
        </main>
    )
}
