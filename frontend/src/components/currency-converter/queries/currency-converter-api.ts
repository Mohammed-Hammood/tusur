import { RATES_REQUEST_TIMEOUT_MS } from "../constants";
import type { CurrencyRatesT } from "../types";

/**
 * Free exchange-rate APIs (no key, CORS enabled), tried one after another until one answers:
 * 1. open.er-api.com (ExchangeRate-API open access): ~160 currencies, updated once a day.
 * 2. fawazahmed0/currency-api (jsDelivr CDN, then Cloudflare Pages mirror): ~200 currencies, updated daily.
 * The browser asks them directly, so the app needs no backend route for the rates.
 */
type Source = {
    name: string
    url: (base: string) => string
    parse: (json: any, base: string) => { rates: Record<string, number>; updated: string | null } | null
}

const upperKeys = (object: unknown): Record<string, number> => {
    const rates: Record<string, number> = {}
    if (object && typeof object === "object") {
        for (const [code, value] of Object.entries(object as Record<string, unknown>)) {
            if (typeof value === "number" && Number.isFinite(value) && value > 0) rates[code.toUpperCase()] = value
        }
    }
    return rates
}

const parseFawaz = (json: any, base: string) => {
    const rates = upperKeys(json?.[base.toLowerCase()])
    return Object.keys(rates).length > 0 ? { rates, updated: typeof json?.date === "string" ? json.date : null } : null
}

const SOURCES: Source[] = [
    {
        name: "open.er-api.com",
        url: base => `https://open.er-api.com/v6/latest/${base}`,
        parse: json => {
            if (json?.result !== "success") return null
            const rates = upperKeys(json.rates)
            if (Object.keys(rates).length === 0) return null
            const unix = Number(json.time_last_update_unix)
            return { rates, updated: unix > 0 ? new Date(unix * 1000).toISOString() : null }
        },
    },
    {
        name: "currency-api (jsDelivr)",
        url: base => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${base.toLowerCase()}.json`,
        parse: parseFawaz,
    },
    {
        name: "currency-api (Cloudflare)",
        url: base => `https://latest.currency-api.pages.dev/v1/currencies/${base.toLowerCase()}.json`,
        parse: parseFawaz,
    },
]

async function getJson(url: string): Promise<unknown> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), RATES_REQUEST_TIMEOUT_MS)
    try {
        const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return await response.json()
    } finally {
        clearTimeout(timer)
    }
}

/** Rates of every currency against `base` (1 base = rates[code]). Throws only when every source failed. */
export async function fetchCurrencyRates(base: string): Promise<CurrencyRatesT> {
    let lastError: unknown = new Error("No rates source")
    for (const source of SOURCES) {
        try {
            const parsed = source.parse(await getJson(source.url(base)), base)
            if (parsed) return { base, source: source.name, ...parsed }
            lastError = new Error(`${source.name}: unexpected answer`)
        } catch (error) {
            lastError = error
        }
    }
    throw lastError
}
