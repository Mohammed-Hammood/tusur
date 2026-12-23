import type { IconType } from "react-icons"
import {
    RiBook2Line,
    RiDatabase2Line,
    RiFilmLine,
    RiImageLine,
    RiMailLine,
    RiMoonLine,
    RiNewspaperLine,
    RiSearchEyeLine,
    RiServerLine,
    RiTranslate2,
} from "react-icons/ri"
import { LOCALE_NAMES } from "@/shared/constants/locale-names"
import { NEWS_FEEDS } from "@/shared/constants/news-feeds"
import {
    SiCloudflare,
    SiDeepl,
    SiGithub,
    SiGoogle,
    SiGooglesearchconsole,
    SiGoogletranslate,
    SiHaveibeenpwned,
    SiInternetarchive,
    SiPixabay,
    SiRailway,
    SiRender,
    SiResend,
    SiUnsplash,
} from "react-icons/si"

/** One outside service the site uses. Its summary is `providers.<id>` in admin.json. */
export type ProviderT = {
    id: string
    name: string
    /** Where to manage it (its dashboard) or, for a free API, its documentation. */
    url: string
    /** Its logo; without one the card shows the icon of its category. */
    icon?: IconType
    /** Its summary when it is not `providers.<id>` (e.g. the same text for every news feed, with its language). */
    summary?: { key: string; values: Record<string, string> }
    /** The id of a news feed: its card shows whether the feed answers (see /api/news/status). */
    newsFeedId?: string
}

/** A category of services: a section of the page and an option of its filter. */
export type ProviderGroupT = {
    /** Its title is `providers_group_<id>` in admin.json. */
    id: string
    icon: IconType
    providers: ProviderT[]
}

/** The outside services of the site, by what they are for. Add a service here and its summary in admin.json. */
export const PROVIDER_GROUPS: ProviderGroupT[] = [
    {
        id: "hosting",
        icon: RiServerLine,
        providers: [
            { id: "railway", name: "Railway", url: "https://railway.com/dashboard", icon: SiRailway },
            { id: "cloudflare", name: "Cloudflare", url: "https://dash.cloudflare.com", icon: SiCloudflare },
            { id: "beget", name: "Beget", url: "https://cp.beget.com" },
            { id: "github", name: "GitHub", url: "https://github.com/Mohammed-Hammood/worldoftechnology-fullstack", icon: SiGithub },
            { id: "render", name: "Render", url: "https://dashboard.render.com", icon: SiRender },
        ],
    },
    {
        id: "email",
        icon: RiMailLine,
        providers: [
            { id: "resend", name: "Resend", url: "https://resend.com/emails", icon: SiResend },
        ],
    },
    {
        id: "search",
        icon: RiSearchEyeLine,
        providers: [
            { id: "google_search_console", name: "Google Search Console", url: "https://search.google.com/search-console", icon: SiGooglesearchconsole },
        ],
    },
    {
        id: "images",
        icon: RiImageLine,
        providers: [
            { id: "unsplash", name: "Unsplash", url: "https://unsplash.com/oauth/applications", icon: SiUnsplash },
            { id: "pixabay", name: "Pixabay", url: "https://pixabay.com/api/docs/", icon: SiPixabay },
        ],
    },
    {
        id: "languages",
        icon: RiTranslate2,
        providers: [
            { id: "google_translate", name: "Google Translate", url: "https://translate.google.com", icon: SiGoogletranslate },
            { id: "mymemory", name: "MyMemory", url: "https://mymemory.translated.net/doc/spec.php" },
            { id: "deepl", name: "DeepL", url: "https://www.deepl.com/pro-api", icon: SiDeepl },
            { id: "piper", name: "Piper", url: "https://github.com/OHF-Voice/piper1-gpl", icon: SiGithub },
            { id: "lingq", name: "LingQ", url: "https://www.lingq.com" },
        ],
    },
    {
        id: "religion",
        icon: RiMoonLine,
        providers: [
            { id: "alquran_cloud", name: "Al Quran Cloud", url: "https://alquran.cloud/api" },
            { id: "tafsir_api", name: "Tafsir API", url: "https://github.com/spa5k/tafsir_api", icon: SiGithub },
            { id: "aladhan", name: "Aladhan", url: "https://aladhan.com/prayer-times-api" },
        ],
    },
    {
        id: "books",
        icon: RiBook2Line,
        providers: [
            { id: "open_library", name: "Open Library", url: "https://openlibrary.org/developers/api" },
            { id: "internet_archive", name: "Internet Archive", url: "https://archive.org/developers/", icon: SiInternetarchive },
            { id: "google_books", name: "Google Books", url: "https://developers.google.com/books", icon: SiGoogle },
            { id: "dbooks", name: "DBooks", url: "https://www.dbooks.org/api/" },
        ],
    },
    {
        // the feeds of the news app, from its list: a new feed appears here by itself
        id: "news",
        icon: RiNewspaperLine,
        providers: (Object.keys(NEWS_FEEDS) as LocaleT[]).flatMap((language) => NEWS_FEEDS[language].map((feed) => ({
            id: `news_${feed.id}`,
            name: feed.name,
            url: feed.url,
            summary: { key: "providers_news_feed", values: { language: LOCALE_NAMES[language] } },
            newsFeedId: feed.id,
        }))),
    },
    {
        id: "movies",
        icon: RiFilmLine,
        providers: [
            { id: "movies_api", name: "Movies API", url: "https://movies-api.accel.li" },
        ],
    },
    {
        id: "data",
        icon: RiDatabase2Line,
        providers: [
            { id: "exchangerate_api", name: "ExchangeRate-API", url: "https://www.exchangerate-api.com/docs/free" },
            { id: "currency_api", name: "Currency API (fawazahmed0)", url: "https://github.com/fawazahmed0/exchange-api", icon: SiGithub },
            { id: "pwned_passwords", name: "Have I Been Pwned", url: "https://haveibeenpwned.com/Passwords", icon: SiHaveibeenpwned },
            { id: "db_ip", name: "DB-IP", url: "https://db-ip.com/db/download/ip-to-city-lite" },
            { id: "api_ninjas", name: "API Ninjas", url: "https://api-ninjas.com/api/quotes" },
        ],
    },
]
