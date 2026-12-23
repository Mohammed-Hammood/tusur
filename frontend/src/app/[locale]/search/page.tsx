"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { Search } from "lucide-react"
import { useAuth } from "@/components/shared/hooks"
import { useAppsTranslation } from "@/components/apps"
import { ArticlesQuery } from "@/components/articles/queries"
import { AppGridCard } from "@/components/apps"
import { ArticleCard } from "@/components/articles"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button, Card, CardDescription, CardTitle, Skeleton } from "@/components/shared/shadcn-ui"
import { Apps } from "@/shared/constants";
import { AppRoutes } from "@/shared/routes";
import { ArticleTypes, ShareLinkTypes, TApp } from "@/shared/types";
import { DefaultSearchFilters, SearchFilters, SearchFiltersTypes } from "./search-filters"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

type Result =
    | { kind: "article"; id: number; item: ArticleTypes }
    | { kind: "app"; id: number; item: TApp }

const includes = (value: string | undefined, query: string) => !!value && value.toLowerCase().includes(query)

export default function SearchPage() {
    const { t } = useTranslation("search")
    const router = useRouter()
    const { isAdmin } = useAuth()
    const { appTitle, appDescription } = useAppsTranslation()
    const { articles, isLoading } = ArticlesQuery()

    // The URL (?q=...) is the single source of truth for the search text.
    const query = (useSearchParams().get("q") ?? "").replaceAll("+", " ").trim()
    const [filters, setFilters] = useState<SearchFiltersTypes>(DefaultSearchFilters)
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)

    const setQuery = useCallback(
        (value: string) => router.replace(AppRoutes.search({ query: encodeURIComponent(value) })),
        [router],
    )

    // A new search starts from the first page.
    useEffect(() => setFilters(s => (s.page === 1 ? s : { ...s, page: 1 })), [query])

    const results = useMemo<Result[]>(() => {
        const q = query.toLowerCase()
        if (!q) return []

        const found: Result[] = []
        if (filters.type !== "app") {
            articles
                .filter(a => a.is_public || isAdmin)
                .filter(a =>
                    includes(a.title, q) || includes(a.summary, q) || includes(a.category, q) ||
                    a.tags?.some(tag => includes(tag.title, q)))
                .forEach(item => found.push({ kind: "article", id: item.id, item }))
        }
        if (filters.type !== "article") {
            Apps
                .filter(a => a.is_public || isAdmin)
                .filter(a =>
                    includes(appTitle(a), q) || includes(appDescription(a), q) || includes(a.title, q) ||
                    a.tags?.some(tag => includes(tag, q)))
                .forEach(item => found.push({ kind: "app", id: item.id, item }))
        }
        return found.sort((a, b) => (filters.order === "id" ? a.id - b.id : b.id - a.id))
    }, [query, filters.type, filters.order, articles, isAdmin, appTitle, appDescription])

    const { limit, page } = filters
    const visible = results.slice((page - 1) * limit, page * limit)

    const shareArticle = (article: ArticleTypes) =>
        setShareLinkModal({
            ...article,
            path: AppRoutes.article({
                article_id: article.id,
                article_slug: article.title.replaceAll(" ", "+"),
            }),
            image: article.image ?? "",
        })

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={results.length}
            queryset={visible}
            disabled={isLoading}
        />
    )

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar />

                <SideLayout>
                    <SideColumn aria-label={t("filters_label")}>
                        <SideCard className="gap-1">
                            <AppHeading icon="search">{t("page_title")}</AppHeading>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>
                        <SearchFilters
                            query={query}
                            onQueryChange={setQuery}
                            filters={filters}
                            setFilters={setFilters}
                            resultsCount={results.length}
                        />
                    </SideColumn>

                    <section className="flex w-full min-w-0 flex-1 flex-col gap-3">
                        {results.length > limit && pagination}

                        {isLoading ? (
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-5">
                                {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-72 w-full" />)}
                            </div>
                        ) : visible.length > 0 ? (
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-5">
                                {visible.map(r => r.kind === "app" ? (
                                    <AppGridCard key={`app_${r.id}`} app={r.item} onShare={setShareLinkModal} />
                                ) : (
                                    <ArticleCard
                                        key={`article_${r.id}`}
                                        article={r.item}
                                        showPrivate={isAdmin}
                                        onShare={shareArticle}
                                        onCategoryClick={setQuery}
                                    />
                                ))}
                            </div>
                        ) : (
                            <Card className="flex flex-col items-center gap-3 border-dashed bg-transparent px-6 py-12 text-center shadow-none">
                                <Search className="h-8 w-8 text-muted-foreground" />
                                <CardTitle className="text-lg">{query ? t("no_results") : t("empty_query")}</CardTitle>
                                {query && <CardDescription>{t("no_results_hint")}</CardDescription>}
                                {query && (
                                    <Button type="button" variant="outline" onClick={() => { setQuery(""); setFilters(DefaultSearchFilters) }}>
                                        {t("reset_filters")}
                                    </Button>
                                )}
                            </Card>
                        )}

                        {!isLoading && results.length > limit && visible.length > 5 && pagination}
                    </section>
                </SideLayout>
            </main>

            <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        </>
    )
}