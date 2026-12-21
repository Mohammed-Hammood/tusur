"use client"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiArticleLine } from "react-icons/ri"
import { Skeleton } from "@/components/shared/shadcn-ui"
import { fetchArticles } from "@/components/articles/queries/articles-api"
import { Endpoints } from "@/shared/constants"
import { localeDirection } from "@/shared/lib/locale-direction"
import { AppRoutes } from "@/shared/routes"
import type { ArticleTypes } from "@/shared/types"
import { SECTION_TITLE } from "./tools-by-category"

const SHOWN = 4

/** The newest articles (the articles list endpoint, newest first): the part of the home page that changes. */
export function LatestArticles() {
    const { t } = useTranslation("common")
    const url = Endpoints.articles({ page: 1, limit: SHOWN, query: "", order: "newest", category: "all", language: "all" })
    const { data, isPending, isError } = useQuery({
        queryKey: [url],
        queryFn: fetchArticles,
        staleTime: 5 * 60 * 1000,
    })
    // the backend may send more than asked for
    const articles = (data?.articles ?? []).slice(0, SHOWN)

    // nothing to show: the section is left out (the tools are the main content)
    if (isError || (!isPending && !articles.length)) return null

    return (
        <section aria-labelledby="home-articles" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="home-articles" className={SECTION_TITLE}>{t("home_latest_articles")}</h2>
                <Link href={AppRoutes.articles} className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1.5 text-sm font-medium text-card-foreground shadow-sm hover:underline">
                    {t("home_all_articles")} <RiArrowRightLine aria-hidden className="rtl:-scale-x-100" />
                </Link>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {isPending
                    ? Array.from({ length: SHOWN }, (_, i) => <li key={i}><Skeleton className="h-64 w-full rounded-xl" /></li>)
                    : articles.map(article => (
                        <li key={article.id}>
                            <Link
                                href={AppRoutes.article({ article_id: article.id, article_slug: article.title.replaceAll(" ", "+") })}
                                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {article.image?.cdn ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={article.image.cdn} alt="" loading="lazy" className="aspect-video w-full bg-muted object-cover" />
                                ) : (
                                    <span className="flex aspect-video w-full items-center justify-center bg-muted text-muted-foreground"><RiArticleLine aria-hidden className="size-8" /></span>
                                )}
                                {/* the title and the summary are in the article's own language and direction */}
                                <span lang={article.language} dir={localeDirection(article.language)} className="flex flex-1 flex-col gap-1 p-3">
                                    <span className="line-clamp-2 font-semibold leading-snug group-hover:underline">{article.title}</span>
                                    <span className="line-clamp-2 text-sm text-muted-foreground">{article.summary}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
            </ul>
        </section>
    )
}
