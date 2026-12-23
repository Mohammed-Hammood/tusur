import type { NewsFeedT } from "@/shared/types/news"

/**
 * The free, public technology feeds (RSS or Atom) of the news app, by language: no API key is needed.
 * Shared because the news app reads them and the admin's providers page lists them with their status.
 * To add a source, add a line here: nothing else has to change.
 */
export const NEWS_FEEDS: Record<LocaleT, readonly NewsFeedT[]> = {
    en: [
        { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/feed/" },
        { id: "the-verge", name: "The Verge", url: "https://www.theverge.com/rss/index.xml" },
        { id: "ars-technica", name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index" },
        { id: "engadget", name: "Engadget", url: "https://www.engadget.com/rss.xml" },
    ],
    ar: [
        { id: "aitnews", name: "عالم التقنية", url: "https://aitnews.com/feed/" },
        { id: "tech-wd", name: "تيك ورلد", url: "https://www.tech-wd.com/wd/feed/" },
        { id: "arabhardware", name: "عرب هاردوير", url: "https://arabhardware.net/feed" },
        { id: "unlimit-tech", name: "أنلمت تك", url: "https://unlimit-tech.com/feed/" },
    ],
    fa: [
        { id: "zoomit", name: "زومیت", url: "https://www.zoomit.ir/feed/" },
        { id: "digiato", name: "دیجیاتو", url: "https://digiato.com/feed" },
        { id: "gadgetnews", name: "گجت نیوز", url: "https://gadgetnews.net/feed/" },
    ],
    es: [
        { id: "xataka", name: "Xataka", url: "https://www.xataka.com/feedburner.xml" },
        { id: "genbeta", name: "Genbeta", url: "https://www.genbeta.com/feedburner.xml" },
        { id: "hipertextual", name: "Hipertextual", url: "https://hipertextual.com/feed" },
        { id: "muycomputer", name: "MuyComputer", url: "https://www.muycomputer.com/feed/" },
    ],
    ru: [
        { id: "habr", name: "Habr", url: "https://habr.com/ru/rss/news/" },
        { id: "3dnews", name: "3DNews", url: "https://3dnews.ru/news/rss/" },
        { id: "ixbt", name: "iXBT", url: "https://www.ixbt.com/export/news.rss" },
        { id: "cnews", name: "CNews", url: "https://www.cnews.ru/inc/rss/news.xml" },
    ],
}

/**
 * The icon of a source: its site's favicon, saved once in public/images/news-sources (64x64 PNG), so the visitor's
 * browser loads it from this site and contacts nobody else. A new feed needs its icon there (tests/news.test.mjs checks).
 */
export const newsSourceIcon = (feedId: string): string => `/images/news-sources/${feedId}.png`
