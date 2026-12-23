/**
 * Bots that may read a page only now and then: robots.txt asks them to wait between pages (app/robots.ts), and
 * proxy.ts answers 429 to the requests that come too soon. robots.txt itself stays open to them (see the matcher of
 * proxy.ts). The wait is counted per bot, not per address: one page an hour is 24 pages a day for all of OpenAI.
 *
 * Why: these bots bring something, but each page is rendered again on every visit and the site has hundreds of
 * thousands of pages (see blocked-bots.ts). Every bot that is in neither list nor allowed-bots.ts is blocked.
 */
const HOUR = 3600

export const LIMITED_BOTS: Readonly<Record<string, number>> = {
    // AI search: the indexes behind the answers of the assistants (December 2026). Their training crawlers are blocked
    // (blocked-bots.ts), and the fetches a person asks for right now are allowed (allowed-bots.ts: aiUsers).
    "OAI-SearchBot": HOUR, // OpenAI: ChatGPT search
    "Claude-SearchBot": HOUR, // Anthropic: Claude's search (it sent too many requests)
    "PerplexityBot": HOUR, // Perplexity
    "Amzn-SearchBot": HOUR, // Amazon: Alexa and Rufus (it crawled the technologies pages)
    "YouBot": HOUR, // You.com
}

/** The limited bot that sent the request, if any. */
export const limitedBot = (userAgent: string | null): string | undefined => {
    const ua = (userAgent ?? "").toLowerCase()
    return Object.keys(LIMITED_BOTS).find(name => ua.includes(name.toLowerCase()))
}

/**
 * When each limited bot last got a page (ms). Kept in the memory of the server: a deploy or a restart forgets it,
 * which only lets one page through early. On globalThis, in case the module is loaded twice.
 */
const store = globalThis as typeof globalThis & { __limitedBots?: Map<string, number> }

/**
 * Lets the request through (undefined) when the bot waited long enough since its last page, and then starts its wait
 * again. Otherwise answers the seconds left: a refused request does not restart the wait.
 */
export function secondsToWait(bot: string, now: number = Date.now()): number | undefined {
    const last = (store.__limitedBots ??= new Map()).get(bot)
    const left = last === undefined ? 0 : last + LIMITED_BOTS[bot] * 1000 - now
    if (left > 0) return Math.ceil(left / 1000)
    store.__limitedBots.set(bot, now)
    return undefined
}
