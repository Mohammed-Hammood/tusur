import { CURRENCY_CODES, CURRENCY_DECIMALS, CURRENCY_HISTORY_LIMIT, DEFAULT_CURRENCY_FROM, DEFAULT_CURRENCY_TO } from "../constants"
import type { CurrencyConverterSettingsT, CurrencyConverterStorageT, CurrencyDecimalsT, CurrencyHistoryItemT } from "../types"

/** The settings "Reset" brings back, and the first visit starts with. */
export const CURRENCY_DEFAULTS: CurrencyConverterSettingsT = { amount: "1", from: DEFAULT_CURRENCY_FROM, to: DEFAULT_CURRENCY_TO, decimals: "auto" }

export const isCurrencyCode = (code: unknown): code is string =>
    typeof code === "string" && CURRENCY_CODES.includes(code)

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

const isHistoryItem = (item: unknown): item is CurrencyHistoryItemT => {
    if (!item || typeof item !== "object") return false
    const it = item as Partial<CurrencyHistoryItemT>
    return typeof it.id === "string" && typeof it.created === "string" && isCurrencyCode(it.from) && isCurrencyCode(it.to)
        && isNumber(it.amount) && isNumber(it.rate) && isNumber(it.result)
}

/** Anything read from the storage (nothing, an older version, a hand-edited value...) -> valid saved data. */
export function repairCurrencyData(saved: unknown): CurrencyConverterStorageT {
    const data = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof CurrencyConverterStorageT, unknown>>
    const D = CURRENCY_DEFAULTS
    return {
        amount: typeof data.amount === "string" && data.amount.length <= 20 ? data.amount : D.amount,
        from: isCurrencyCode(data.from) ? data.from : D.from,
        to: isCurrencyCode(data.to) ? data.to : D.to,
        decimals: CURRENCY_DECIMALS.includes(data.decimals as CurrencyDecimalsT) ? (data.decimals as CurrencyDecimalsT) : D.decimals,
        history: (Array.isArray(data.history) ? data.history : []).filter(isHistoryItem).slice(0, CURRENCY_HISTORY_LIMIT),
    }
}

/** Newest first, at most CURRENCY_HISTORY_LIMIT items; the same conversion (amount + pair) is kept once, moved to the top with the new rate. */
export function withHistoryItem(
    history: CurrencyHistoryItemT[],
    item: Omit<CurrencyHistoryItemT, "id" | "created">,
    now: Date = new Date(),
): CurrencyHistoryItemT[] {
    return [
        { ...item, id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`, created: now.toISOString() },
        ...history.filter(old => !(old.amount === item.amount && old.from === item.from && old.to === item.to)),
    ].slice(0, CURRENCY_HISTORY_LIMIT)
}
