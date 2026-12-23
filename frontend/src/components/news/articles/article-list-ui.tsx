"use client"
import { useMemo } from "react"
import type { NewsArticleT } from "../types"
import { ArticleCard } from "./article-card-ui"

type ArticleListProps = {
    /** The articles of the current page. */
    articles: readonly NewsArticleT[]
    readIds: readonly string[]
    /** The first article of the first page is the lead story, with a large picture. */
    withLead: boolean
    onOpen: (article: NewsArticleT) => void
}

/** One page of articles, one card each. */
export function ArticleList({ articles, readIds, withLead, onOpen }: ArticleListProps) {
    const readSet = useMemo(() => new Set(readIds), [readIds])

    return (
        <div className="flex flex-col gap-2">
            {articles.map((article, index) => (
                <ArticleCard key={article.id} article={article} featured={withLead && index === 0} read={readSet.has(article.id)} onOpen={onOpen} />
            ))}
        </div>
    )
}
