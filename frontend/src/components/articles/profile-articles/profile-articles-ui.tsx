"use client"
import { useMemo, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/components/shared/hooks"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { Button } from "@/components/shared/shadcn-ui"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import type { ArticleTypes, ArticlesFiltersTypes, ShareLinkTypes } from "@/shared/types"
import { ArticleCard, ArticlesListSkeleton } from "../article-card"
import { DefaultArticlesFilters } from "../constants"
import { ArticlesFilters } from "../filters"
import { AddEditArticleModal } from "../modals"
import { ArticlesQuery } from "../queries"

type Props = {
    /** The handle of the user whose articles are listed. */
    handle: string
    /** The logged in user's own profile: "Add article" and their drafts. */
    isProfileOwner: boolean
    /** Shown full width above the filters and the list (the profile card of the page). */
    header?: ReactNode
    /** Extra buttons under the filters (e.g. the profile settings of the owner). */
    actions?: ReactNode
}

/**
 * The articles of a user (profile pages): optional header, then side filters next to the list of articles.
 * Everybody sees the public ones; the author (and the admins) also see the drafts.
 */
export function ProfileArticles({ handle, isProfileOwner, header, actions }: Props) {
    const { t } = useTranslation("articles")
    const { isAdmin, profile } = useAuth()
    // a new object only when the profile changes: "Reset" goes back to this user's articles
    const initialFilters = useMemo<ArticlesFiltersTypes>(() => ({ ...DefaultArticlesFilters, author: handle }), [handle])
    const { articles, articles_count, filters, isLoading, isFetching, isError, refetch, setFilters, resetFilters } = ArticlesQuery(initialFilters)
    const [addArticleModal, setAddArticleModal] = useState<boolean>(false)
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const { page, limit } = filters

    // the author (and the admins) see an article while it is a draft
    const canManage = (article: ArticleTypes): boolean => isAdmin || (!!profile && article.user.id === profile.id)
    const visibleArticles = articles.filter(article => article.is_public || canManage(article))

    const shareArticle = (article: ArticleTypes) =>
        setShareLinkModal({
            ...article,
            path: AppRoutes.article({ article_id: article.id, article_slug: article.title.replaceAll(" ", "+") }),
            image: article.image ?? "",
        })

    const pagination = (
        <Pagination
            queryset={articles}
            totalCount={articles_count}
            page={page}
            limit={limit}
            setPage={(page: number) => setFilters(s => ({ ...s, page }))}
            disabled={isFetching}
        />
    )

    return (<>
        <div className="flex w-full flex-col gap-3">
            {header}

            <SideLayout>
                <SideColumn>
                    <ArticlesFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        articlesCount={articles_count}
                        disabled={isFetching}
                        onAdd={isProfileOwner ? () => setAddArticleModal(true) : undefined}
                    />
                    {actions}
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {articles_count > limit && pagination}

                    {isLoading
                        ? <ArticlesListSkeleton count={Math.min(limit, 3)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center text-card-foreground">
                                <p className="text-muted-foreground">{t("load_error")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("try_again")}</Button>
                            </div>
                            : visibleArticles.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center text-card-foreground">
                                    <p className="text-muted-foreground">{t("no_articles_found")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className={`flex flex-col gap-3 transition-opacity ${isFetching ? "opacity-60" : ""}`} aria-busy={isFetching}>
                                    {visibleArticles.map(article => (
                                        <ArticleCard
                                            key={article.id}
                                            article={article}
                                            showPrivate={canManage(article)}
                                            onShare={shareArticle}
                                            onCategoryClick={category => setFilters(s => ({ ...s, category, page: 1 }))}
                                        />
                                    ))}
                                </div>}

                    {!isLoading && articles_count > limit && articles.length >= 5 && pagination}
                </section>
            </SideLayout>
        </div>

        <AddEditArticleModal open={addArticleModal} onClose={() => setAddArticleModal(false)} />
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
    </>)
}
