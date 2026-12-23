import type { MetadataRoute } from "next"
import { BLOCKED_BOTS } from "@/shared/lib/blocked-bots"
import { LIMITED_BOTS } from "@/shared/lib/limited-bots"
import { ALLOWED_BOTS } from "@/shared/lib/allowed-bots"
import { SITE_URL } from "@/shared/lib/site-url"
import { hadithSitemapCount } from "./sitemaps/hadith/sitemap"

/** The allowed bots, as robots.txt names them (a group's name has no "/" or space). */
const ROBOTS_ALLOWED = Object.values(ALLOWED_BOTS).flat().filter((name) => !/[\/ ]/.test(name))

/** Read again once a day, like the sitemaps it lists. */
export const revalidate = 86_400

/**
 * /robots.txt: only the allowed bots may crawl, and not the API routes; the limited ones must wait between pages. It lists every sitemap: they all live in
 * app/sitemaps/<mini-app>/sitemap.ts, at /sitemaps/<mini-app>/sitemap.xml (or /sitemap/<id>.xml when split).
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
    const hadith = await hadithSitemapCount()
    // in the order of the apps (Movies has none: its pages link to torrents of commercial films)
    const paths = [
        "/sitemaps/articles/sitemap.xml",
        "/sitemaps/books/sitemap.xml",
        "/sitemaps/images/sitemap.xml",
        "/sitemaps/quotes/sitemap.xml",
        "/sitemaps/progress-tracker/sitemap.xml",
        "/sitemaps/languages/sitemap.xml",
        "/sitemaps/prayer-times/sitemap.xml",
        "/sitemaps/calendar/sitemap.xml",
        "/sitemaps/typing-speed-test/sitemap.xml",
        "/sitemaps/quran/sitemap.xml",
        ...Array.from({ length: hadith }, (_, id) => `/sitemaps/hadith/sitemap/${id}.xml`),
        "/sitemaps/stopwatch/sitemap.xml",
        "/sitemaps/currency-converter/sitemap.xml",
        "/sitemaps/html-compiler/sitemap.xml",
        "/sitemaps/calculator/sitemap.xml",
        "/sitemaps/determinant/sitemap.xml",
        "/sitemaps/traveling-salesman-problem/sitemap.xml",
        "/sitemaps/3x/sitemap.xml",
        "/sitemaps/snake/sitemap.xml",
        "/sitemaps/fun-math/sitemap.xml",
        "/sitemaps/unit-converter/sitemap.xml",
        "/sitemaps/base-converter/sitemap.xml",
        "/sitemaps/zip-recover/sitemap.xml",
        "/sitemaps/password-strength/sitemap.xml",
        "/sitemaps/markdown-editor/sitemap.xml",
        "/sitemaps/qr-studio/sitemap.xml",
        "/sitemaps/number-grid/sitemap.xml",
        "/sitemaps/technologies/sitemap.xml",
        "/sitemaps/cars/sitemap.xml",
        "/sitemaps/news/sitemap.xml",
        "/sitemaps/maps/sitemap.xml",
    ]
    return {
        rules: [
            // every bot that is not named below: none may crawl (proxy.ts answers 403 to the ones that try)
            { userAgent: "*", disallow: "/" },
            // search engines, link previews, AI assistants opening a page for a person, monitors, SEO checks
            { userAgent: ROBOTS_ALLOWED, allow: "/", disallow: "/api/" },
            // AI training crawlers, by name (the list says why)
            { userAgent: BLOCKED_BOTS, disallow: "/" },
            // bots that must wait between two pages (seconds): a bot follows only the group with its name, so "/api/" is repeated
            ...Object.entries(LIMITED_BOTS).map(([userAgent, crawlDelay]) => (
                { userAgent, allow: "/", disallow: "/api/", crawlDelay }
            )),
        ],
        sitemap: paths.map((path) => new URL(path, SITE_URL).href),
    }
}
