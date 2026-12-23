"use client"
import { useCallback, useEffect, useMemo, useRef } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckDoubleLine, RiErrorWarningLine, RiRefreshLine } from "react-icons/ri"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { NEWS_FEEDS } from "@/shared/constants/news-feeds"
import i18nConfig from "@/shared/i18n/i18n-config"
import { timeAgo } from "@/shared/lib/datetime"
import { ArticleList, ArticleListSkeleton, NewsMessage } from "../articles"
import { ALL_SOURCES } from "../constants"
import { NewsFiltersCard } from "../filters"
import { useNewsFilters, useNewsUrlSync } from "../hooks"
import { filterArticles } from "../lib"
import { useNewsQuery } from "../queries"
import { RecentArticlesCard } from "../recent"
import { useNewsStore } from "../store"
import { TitleCard } from "../title-card"
import type { NewsArticleT, NewsLanguageT } from "../types"

/** Tech news from free RSS/Atom feeds, in the language the visitor picks (/news). */
export function NewsPage() {
    const { t, i18n } = useTranslation("news")
    const siteLanguage = (i18nConfig.locales.includes(i18n.language as LocaleT) ? i18n.language : i18nConfig.defaultLocale) as NewsLanguageT
    // reads the saved data and a shared link, then keeps the address in step with the view
    useNewsUrlSync()

    const ready = useNewsStore((state) => state.ready)
    const readIds = useNewsStore((state) => state.readIds)
    const recent = useNewsStore((state) => state.recent)
    const page = useNewsStore((state) => state.page)
    const setPage = useNewsStore((state) => state.setPage)
    const setSource = useNewsStore((state) => state.setSource)
    const markRead = useNewsStore((state) => state.markRead)
    const markAllRead = useNewsStore((state) => state.markAllRead)
    const clearRecent = useNewsStore((state) => state.clearRecent)

    const filters = useNewsFilters(siteLanguage)
    const { search, source, sort, language, pageSize } = filters
    // the news of the site language may already be here (the layout reads them): they show before the saved data is read
    const query = useNewsQuery(language, ready)
    const news = query.data

    // a shared link can name a source of another language: show every source instead of an empty list
    useEffect(() => {
        if (ready && source !== ALL_SOURCES && !NEWS_FEEDS[language].some((feed) => feed.id === source)) setSource(ALL_SOURCES)
    }, [ready, language, source, setSource])

    const matching = useMemo(() => filterArticles(news?.articles ?? [], { search, source, sort }), [news, search, source, sort])
    const pages = Math.max(1, Math.ceil(matching.length / pageSize))
    // a shorter list (another search, another source) can leave the page past the end: show the last one
    const currentPage = Math.min(page, pages)
    const visible = matching.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    const handleOpen = useCallback((article: NewsArticleT) => markRead(article), [markRead])

    const listTop = useRef<HTMLElement>(null)
    const goToPage = (next: number) => {
        setPage(next)
        // the new page starts where the list starts, not where the pagination was
        const top = listTop.current
        if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: "start" })
    }

    const staleSources = news?.sources.filter((item) => item.stale).length ?? 0

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />

            <SideLayout>
                <SideColumn>
                    <TitleCard />

                    {news && (
                        <SideCard className="gap-1 text-sm">
                            <p suppressHydrationWarning>{t("summary_updated", { time: timeAgo(news.fetchedAt, i18n.language) })}</p>
                            <p className="text-muted-foreground">
                                {t("summary_sources", {
                                    online: news.sources.filter((item) => item.ok).length,
                                    total: news.sources.length,
                                })}
                            </p>
                            {staleSources > 0 && <p className="text-muted-foreground">{t("summary_stale", { count: staleSources })}</p>}
                        </SideCard>
                    )}

                    <ControlPanelCard>
                        <div className="flex flex-col gap-2">
                            <Button type="button" className="gap-2" onClick={() => void query.refetch()} disabled={!ready || query.isFetching}>
                                <RiRefreshLine aria-hidden className={query.isFetching ? "animate-spin" : undefined} /> {t("refresh")}
                            </Button>
                            <Button type="button" variant="outline" className="gap-2" onClick={() => markAllRead(matching)} disabled={matching.length === 0}>
                                <RiCheckDoubleLine aria-hidden /> {t("mark_all_read")}
                            </Button>
                        </div>
                    </ControlPanelCard>

                    <NewsFiltersCard filters={filters} total={matching.length} />
                    <RecentArticlesCard items={recent} onClear={clearRecent} />
                </SideColumn>

                <section ref={listTop} aria-busy={query.isFetching} className="mx-auto flex w-full min-w-0 max-w-[900px] scroll-mt-20 flex-col gap-3">
                    {/* a failed refresh keeps the articles already on the page */}
                    {news && query.isError && (
                        <p role="status" className="flex items-center gap-2 rounded-lg border border-border bg-card p-3 text-sm text-card-foreground">
                            <RiErrorWarningLine aria-hidden className="size-4 shrink-0 text-highlight" />
                            {t("refresh_failed")}
                        </p>
                    )}

                    {news ? (
                        matching.length === 0 ? (
                            <NewsMessage title={t("empty_title")} description={t("empty_description")} />
                        ) : (
                            <ArticleList articles={visible} readIds={readIds} withLead={currentPage === 1} onOpen={handleOpen} />
                        )
                    ) : query.isError ? (
                        <NewsMessage
                            title={t("error_title")}
                            description={t("error_description")}
                            action={<Button type="button" onClick={() => void query.refetch()}>{t("try_again")}</Button>}
                        />
                    ) : (
                        <ArticleListSkeleton />
                    )}

                    {matching.length > pageSize && (
                        <Pagination page={currentPage} setPage={goToPage} limit={pageSize} totalCount={matching.length} />
                    )}
                </section>
            </SideLayout>
        </main>
    )
}
