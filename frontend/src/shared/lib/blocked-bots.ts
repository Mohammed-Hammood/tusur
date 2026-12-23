import { isAllowedBot, looksLikeBot } from "./allowed-bots"
import { limitedBot } from "./limited-bots"

/**
 * Bots that may not read the site: robots.txt tells them so (app/robots.ts), and proxy.ts answers 403 to the ones that
 * come anyway, before a page is rendered. robots.txt itself stays open to them (see the matcher of proxy.ts).
 * Since December 2026 every bot is blocked unless it is allowed (allowed-bots.ts) or limited (limited-bots.ts): this
 * list names the AI training crawlers and SEO crawlers that robots.txt refuses by name, and isBlockedBot also refuses any other
 * user agent that looks automated.
 *
 * Why: the hadith pages alone are about 280,000 addresses (56,000 hadith x 5 languages) and every visit renders the
 * page again, so a crawler that reads them all keeps the server busy and raises the hosting bill (December 2026).
 *
 * None of them is a search engine: blocking them does not change the site's place in Google, Bing or Yandex.
 * Never add Googlebot, Bingbot, YandexBot, Applebot or DuckDuckBot here: the site would disappear from their results.
 * A bot is matched by a part of its user agent, case-insensitively: a name must not be part of an allowed bot's.
 */
export const BLOCKED_BOTS = [
    // AI training. The bots that open a page for a person stay allowed (allowed-bots.ts), the AI search crawlers
    // one page an hour (limited-bots.ts)
    "ClaudeBot", // Anthropic: the hadith pages got about 6 requests a second
    "GPTBot", // OpenAI
    "meta-externalagent", // Meta (link previews are facebookexternalhit: allowed)
    "FacebookBot", // Meta
    "CCBot", // Common Crawl: a public copy of the web that many AI models are trained on
    "Bytespider", // ByteDance (TikTok)
    "Amazonbot", // Amazon
    "cohere-ai", // Cohere
    "cohere-training-data-crawler", // Cohere
    "Diffbot", // Diffbot: data sold for AI
    "AI2Bot", // Allen Institute for AI
    "Timpibot", // Timpi
    "ImagesiftBot", // ImageSift: images
    // Names that only say "do not train on this" in robots.txt: the same company's search crawler (Googlebot,
    // Applebot) still reads the site, and no request carries these names
    "Google-Extended", // Google: Gemini
    "Applebot-Extended", // Apple: Apple Intelligence
    // SEO tools' crawlers: they collect data (mostly links between sites) for their own customers and crawl a lot.
    // The audits an owner runs on the site stay allowed (allowed-bots.ts: seo)
    "AhrefsBot", // Ahrefs
    "SemrushBot", // Semrush
    "SERankingBacklinksBot", // SE Ranking
    "MJ12bot", // Majestic
    "DotBot", // Moz
]

const BLOCKED = new RegExp(BLOCKED_BOTS.join("|"), "i")

/**
 * The bots named above, and every user agent that looks automated but is neither allowed nor limited (curl,
 * python-requests, scanners, unknown crawlers...). Browsers pass.
 */
export const isBlockedBot = (userAgent: string | null): boolean => {
    if (BLOCKED.test(userAgent ?? "")) return true
    if (isAllowedBot(userAgent) || limitedBot(userAgent)) return false
    return looksLikeBot(userAgent)
}
