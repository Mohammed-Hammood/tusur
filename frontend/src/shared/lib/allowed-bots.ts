/**
 * The only bots that may read the site's pages (December 2026): every other request whose user agent looks automated
 * (looksLikeBot) gets 403 in proxy.ts, and robots.txt asks every other bot to stay away (app/robots.ts).
 * The AI search crawlers are allowed too, but only one page an hour each: they are in limited-bots.ts.
 *
 * A bot is matched by a part of its user agent, case-insensitively. Before removing a search engine, know that the
 * site would disappear from its results.
 *
 * A user agent can be faked: a scanner that calls itself Googlebot gets through, and one that calls itself Firefox
 * is not caught at all. This list only stops the bots that say who they are (the honest ones).
 */
export const ALLOWED_BOTS = {
    /** Search engines: they bring the visitors. */
    search: [
        // Google: Search, Images, Video, News, Discover, Search Console's tests, Shopping, AdSense, Ads
        "Googlebot", "Google-InspectionTool", "GoogleOther", "Google-Site-Verification", "Storebot-Google",
        "AdsBot-Google", "Mediapartners-Google", "APIs-Google", "FeedFetcher-Google", "Google-Safety",
        // Microsoft Bing (also the results of DuckDuckGo, Ecosia, Yahoo...)
        "bingbot", "BingPreview", "MicrosoftPreview", "adidxbot", "msnbot",
        "Slurp", // Yahoo
        "Yandex", // YandexBot, YandexImages, YandexMobileBot...
        "Baiduspider", // Baidu (China)
        "Yeti", // Naver (South Korea)
        "Daum", // Daum (South Korea)
        "PetalBot", "AspiegelBot", // Huawei Petal Search
        "Sogou", // Sogou (China)
        "SeznamBot", // Seznam (Czechia)
        "coccocbot", // Cốc Cốc (Vietnam)
        "DuckDuckBot", "DuckAssistBot", // DuckDuckGo
        "Applebot", // Apple: Siri, Spotlight, Safari suggestions; also the link previews of iMessage
        "Bravebot", // Brave Search
        "Qwantbot", "Qwantify", // Qwant
        "MojeekBot", // Mojeek
        "Kagibot", // Kagi
    ],
    /** Link previews: the card (title, picture) a chat or social app shows when someone shares a link to the site. */
    previews: [
        "facebookexternalhit", "Facebot", // Facebook, Instagram, Messenger
        "WhatsApp",
        "TelegramBot",
        "Twitterbot", // X
        "LinkedInBot",
        "Slackbot", // Slackbot-LinkExpanding
        "Discordbot",
        "SkypeUriPreview", // Skype, Microsoft Teams
        "Pinterest",
        "redditbot",
        "vkShare", // VK
        "Viber",
        "Snapchat",
        "Mastodon",
        "Bluesky", // Bluesky Cardyb
        "Embedly",
        "Iframely",
    ],
    /**
     * AI assistants opening a page because a person asked about it right now (not crawlers): one request is one
     * person. Their search crawlers are limited to one page an hour (limited-bots.ts).
     */
    aiUsers: [
        "ChatGPT-User", // OpenAI
        "Claude-User", // Anthropic
        "Perplexity-User", // Perplexity
        "MistralAI-User", // Mistral
        "meta-externalfetcher", // Meta AI
    ],
    /** Uptime monitors and the host's health checks. */
    monitors: [
        "UptimeRobot", "Pingdom", "StatusCake", "Better Uptime", "BetterStack", "Site24x7", "Freshping", "HetrixTools",
        "updown.io", "Uptime-Kuma", "Checkly", "GoogleStackdriverMonitoring", "Render/",
    ],
    /** SEO tools that check the site when its owner asks (the crawlers of the big SEO tools are blocked: blocked-bots.ts). */
    seo: [
        "Chrome-Lighthouse", // Lighthouse, PageSpeed Insights
        "W3C_Validator", "W3C-checklink", "Validator.nu",
        "Screaming Frog SEO Spider", "Sitebulb", "SiteAuditBot", "AhrefsSiteAudit", "SeobilityBot",
    ],
} as const

const escape = (name: string): string => name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")

const ALLOWED = new RegExp(Object.values(ALLOWED_BOTS).flat().map(escape).join("|"), "i")

export const isAllowedBot = (userAgent: string | null): boolean => ALLOWED.test(userAgent ?? "")

/**
 * The user agent of a program rather than a browser: the words of bots and crawlers, the HTTP libraries of scripts
 * (curl, python-requests, Go, Java, Node...) and headless browsers. An empty one too: every browser sends one.
 * "(?<!cu)bot": a Cubot phone's browser says "CUBOT_X30".
 */
const BOT_LIKE = new RegExp([
    "^\\s*$", "(?<!cu)bot", "crawl", "spider", "slurp", "scrap", "archiv", "fetch", "preview", "monitor", "checker",
    "validator", "http[-_ ]?client", "python", "curl", "wget", "libwww", "go-http", "okhttp", "java/", "axios",
    "node", "undici", "aiohttp", "httpx", "headless", "phantom", "ruby", "php", "guzzle", "perl", "postman",
    "insomnia", "zgrab", "masscan", "nmap", "nikto", "sqlmap", "nuclei",
].join("|"), "i")

export const looksLikeBot = (userAgent: string | null): boolean => BOT_LIKE.test(userAgent ?? "")
