
import type { MetadataRoute } from "next"
import { request } from "@/shared/api/request"
import type { BackendArticleT, BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants/endpoints"
import { SITE_URL, articlePath, sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The articles for search engines: /sitemaps/articles/sitemap.xml (robots.txt lists it). Each article is written in one
 * language, so it is given once, at its address in that language ("/ar/articles/12/..." for an Arabic one); the
 * list page is given in every language.
*/
/** Read again once a day. */
export const revalidate = 86_400

/** The most the API gives in one page. */
const PAGE_SIZE = 100

/** The public articles, newest first (the API gives the drafts to admins only, and no token is sent). */
async function publicArticles(): Promise<BackendArticleT[]> {
    const articles: BackendArticleT[] = []
    for (let page = 1; ; page++) {
        const url = Endpoints.articles({ page, limit: PAGE_SIZE, query: "", order: "newest", category: "all", language: "all" })
        const { items, count } = await request<BackendPageT<BackendArticleT>>(url, { next: { revalidate } })
        articles.push(...items)
        if (!items.length || articles.length >= count) return articles
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const list: MetadataRoute.Sitemap[number] = { ...sitemapEntry(AppRoutes.articles), changeFrequency: "weekly", priority: 0.8 }
    let articles: BackendArticleT[]
    try {
        articles = await publicArticles()
    } catch {
        // the API cannot be reached (a build without it): the list page only, filled when the API answers
        return [list]
    }
    return [
        list,
        ...articles.filter((article) => article.is_public).map((article) => ({
            url: new URL(articlePath(article), SITE_URL).href,
            lastModified: article.updated_at,
        })),
    ]
}
