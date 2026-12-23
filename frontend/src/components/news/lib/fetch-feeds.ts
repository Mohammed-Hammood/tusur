import { NEWS_FEEDS } from "@/shared/constants/news-feeds"
import { FEED_REVALIDATE_SECONDS, FEED_TIMEOUT_MS, MAX_ARTICLES } from "../constants"
import type { NewsArticleT, NewsFeedT, NewsLanguageT, NewsResponseT, NewsSourceStatusT } from "../types"
import { parseFeed } from "./parse-feed"

const HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; WorldOfTechnologyNews/1.0)",
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
}

/**
 * The last articles each feed gave (in the memory of this server). When a feed is down, its last articles are
 * served again and marked `stale`, so a publisher's outage leaves its stories on the page instead of removing them.
 */
const lastGood = new Map<string, NewsArticleT[]>()

type FeedResultT = { status: NewsSourceStatusT; articles: NewsArticleT[] }

async function loadFeed(feed: NewsFeedT, language: NewsLanguageT): Promise<FeedResultT> {
    const status = (ok: boolean, stale: boolean, count: number): NewsSourceStatusT => ({ id: feed.id, name: feed.name, ok, stale, count })
    try {
        const response = await fetch(feed.url, {
            headers: HEADERS,
            signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
            next: { revalidate: FEED_REVALIDATE_SECONDS },
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const articles = parseFeed(await response.text(), feed, language)
        if (articles.length === 0) throw new Error("no articles")
        lastGood.set(feed.id, articles)
        return { status: status(true, false, articles.length), articles }
    } catch {
        const old = lastGood.get(feed.id) ?? []
        return { status: status(false, old.length > 0, old.length), articles: old }
    }
}

/** Reads every feed of one language in parallel (server only). A feed that fails never breaks the others. */
export async function fetchNewsByLanguage(language: NewsLanguageT): Promise<NewsResponseT> {
    const results = await Promise.all(NEWS_FEEDS[language].map((feed) => loadFeed(feed, language)))

    const seen = new Set<string>()
    const articles = results
        .flatMap((result) => result.articles)
        .filter((article) => (seen.has(article.url) ? false : (seen.add(article.url), true)))
        .sort((a, b) => Date.parse(b.publishedAt || "0") - Date.parse(a.publishedAt || "0"))
        .slice(0, MAX_ARTICLES)

    return {
        language,
        fetchedAt: new Date().toISOString(),
        articles,
        sources: results.map((result) => result.status),
    }
}

/** The status of every feed of every language (server only), for the admin's providers page. */
export async function fetchAllFeedStatuses(): Promise<NewsSourceStatusT[]> {
    const languages = Object.keys(NEWS_FEEDS) as NewsLanguageT[]
    const all = await Promise.all(languages.map((language) => fetchNewsByLanguage(language)))
    return all.flatMap((news) => news.sources)
}
