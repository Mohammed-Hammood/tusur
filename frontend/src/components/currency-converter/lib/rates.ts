import { isCurrencyCode } from "./saved-data";
import type { CurrencyRatesT } from "../types";

/** "usd-eur" / "USD-EUR" -> ["USD", "EUR"] (null when it is not a pair of known currencies). */
export function parseCurrencyPair(pair: string | undefined): [string, string] | null {
    const [from, to, extra] = decodeURIComponent(pair ?? "").toUpperCase().split("-")
    return extra === undefined && isCurrencyCode(from) && isCurrencyCode(to) ? [from, to] : null
}

/** 1 `from` = ? `to`, using the rates of any base (cross rate). null when a currency is missing from them. */
export function crossRate(data: CurrencyRatesT | undefined, from: string, to: string): number | null {
    if (from === to) return 1
    if (!data) return null
    const rateOf = (code: string) => (code === data.base ? 1 : data.rates[code])
    const a = rateOf(from)
    const b = rateOf(to)
    return a > 0 && b > 0 ? b / a : null
}
