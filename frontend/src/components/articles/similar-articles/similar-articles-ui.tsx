"use client"
import { useTranslation } from "react-i18next"
import { RiStackLine } from "react-icons/ri"
import { Skeleton } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import type { ArticleTypes } from "@/shared/types"
import { ArticleLinkRow } from "../article-link-row"
import { useSimilarArticles } from "../queries"

type Props = { article: ArticleTypes }

/** Side card of the article page: other articles of its category, the best rated first. */
export function SimilarArticles({ article }: Props) {
    const { t } = useTranslation("articles")
    const { articles, isLoading, isError } = useSimilarArticles(article)

    return (
        <CollapsibleSideCard
            label={t("similar_title")}
            title={<span className="flex items-center gap-2"><RiStackLine aria-hidden /> {t("similar_title")}</span>}
        >
            {isLoading ? (
                <ul className="flex flex-col gap-1.5" aria-busy="true" aria-label={t("similar_title")}>
                    {Array.from({ length: 3 }, (_, i) => <li key={i}><Skeleton className="h-[60px] w-full rounded-lg" /></li>)}
                </ul>
            ) : isError ? (
                <p className="text-sm text-muted-foreground">{t("similar_error")}</p>
            ) : articles.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("similar_empty")}</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {articles.map(item => (
                        <li key={item.id}>
                            <ArticleLinkRow
                                href={AppRoutes.article({ article_id: item.id, article_slug: item.title.replaceAll(" ", "+") })}
                                title={item.title}
                                image={item.image?.cdn}
                                language={item.language}
                                meta={<span lang={item.language} dir="auto">{item.summary}</span>}
                            />
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
