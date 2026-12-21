"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { ArticlesQuery } from "@/components/articles/queries";
import {
    ArticleCard,
    ArticlesFilters,
    ArticlesListSkeleton,
    AddEditArticleModal,
    RecentlyRead,
} from "@/components/articles";
import { useArticlesHistoryStore } from "@/components/articles/store";
import { SocialShareModal } from "@/components/shared/modals";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import { Button } from "@/components/shared/shadcn-ui";
import { AppRoutes } from "@/shared/routes";
import { ArticleTypes, ShareLinkTypes } from "@/shared/types";

function ArticlesPage() {
    const { articles, articles_count, filters, isLoading, isFetching, isError, refetch, setFilters, resetFilters } = ArticlesQuery();
    const { limit, page } = filters;
    const { isAdmin, isAuthenticated, profile } = useAuth();
    // the author (and the admins) manage an article and see it while it is a draft
    const canManage = (article: ArticleTypes): boolean => isAdmin || (!!profile && article.user.id === profile.id);
    const { t } = useTranslation();
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null);
    const [addArticleModal, setAddArticleModal] = useState<boolean>(false);

    const visibleArticles = articles.filter(item => item.is_public || canManage(item));

    // the "Recently read" list is saved on the device: read it on the client
    const loadHistory = useArticlesHistoryStore(state => state.load);
    useEffect(() => loadHistory(), [loadHistory]);

    const shareArticle = (article: ArticleTypes) =>
        setShareLinkModal({
            ...article,
            path: AppRoutes.article({
                article_id: article.id,
                article_slug: article.title.replaceAll(" ", "+"),
            }),
            image: article.image ?? "",
        });

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={articles_count}
            queryset={articles}
            disabled={isFetching}
        />
    );

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <h1 className="text-2xl font-bold tracking-tight">{t("page_title")}</h1>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <ArticlesFilters
                        filters={filters}
                        setFilters={setFilters}
                        articlesCount={articles_count}
                        disabled={isFetching}
                        resetFilters={resetFilters}
                        onAdd={isAuthenticated ? () => setAddArticleModal(true) : undefined}
                    />
                    <RecentlyRead />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {articles_count > limit && pagination}

                    {isLoading
                        ? <ArticlesListSkeleton count={Math.min(limit, 5)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center">
                                <p className="text-muted-foreground">{t("load_error")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("try_again")}</Button>
                            </div>
                        : visibleArticles.length === 0
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center">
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
                                        onCategoryClick={category => setFilters({ ...filters, category, page: 1 })}
                                    />
                                ))}
                            </div>}

                    {!isLoading && articles_count > limit && articles.length >= 5 && pagination}
                </section>
            </SideLayout>
        </main>
        <AddEditArticleModal open={addArticleModal} onClose={() => setAddArticleModal(false)} />
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
    </>)
}
export default ArticlesPage;