import type { CurrencyDecimalsT } from "../types";
import { CURRENCY_AMOUNT_MAX_LENGTH, CURRENCY_MAX_AMOUNT } from "../constants";

/** Keeps digits and one dot ("1,5" and "1.5" both work), at most CURRENCY_AMOUNT_MAX_LENGTH characters, and nothing above CURRENCY_MAX_AMOUNT. */
export function sanitizeAmount(raw: string): string {
    const text = raw.replace(/,/g, ".").replace(/[^0-9.]/g, "")
    const [integer, ...rest] = text.split(".")
    const clean = (rest.length > 0 ? `${integer}.${rest.join("")}` : integer).slice(0, CURRENCY_AMOUNT_MAX_LENGTH)
    return Number(clean) > CURRENCY_MAX_AMOUNT ? String(CURRENCY_MAX_AMOUNT) : clean
}

/** "" and "." are 0. */
export function parseAmount(text: string): number {
    const value = Number(text)
    return Number.isFinite(value) && value > 0 ? value : 0
}

/** Latin digits in every language, so what is shown matches what is typed. */
const numberLocale = (locale: string) => `${locale}-u-nu-latn`

/**
 * "auto": two decimals for 1 and more, four significant digits below 1 (so 0.00652 is not shown as 0.01);
 * otherwise the number of decimals the user chose.
 */
export function formatCurrencyNumber(value: number, locale: string, decimals: CurrencyDecimalsT = "auto"): string {
    if (!Number.isFinite(value)) return "—"
    let options: Intl.NumberFormatOptions
    if (decimals !== "auto") {
        options = { minimumFractionDigits: Number(decimals), maximumFractionDigits: Number(decimals) }
    } else if (Math.abs(value) >= 1 || value === 0) {
        options = { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    } else {
        options = { maximumSignificantDigits: 4 }
    }
    try {
        return new Intl.NumberFormat(numberLocale(locale), options).format(value)
    } catch {
        return value.toFixed(decimals === "auto" ? 2 : Number(decimals))
    }
}

/** An exchange rate: up to 6 significant digits, no more than 2 decimals once it is 1000 or more. */
export function formatCurrencyRate(rate: number, locale: string): string {
    if (!Number.isFinite(rate)) return "—"
    const options: Intl.NumberFormatOptions = rate >= 1000
        ? { maximumFractionDigits: 2 }
        : { maximumSignificantDigits: 6 }
    try {
        return new Intl.NumberFormat(numberLocale(locale), options).format(rate)
    } catch {
        return String(rate)
    }
}

/** The amount as the user typed it, with digit grouping: "1,250.5" (no forced decimals). */
export function formatCurrencyAmount(value: number, locale: string): string {
    try {
        return new Intl.NumberFormat(numberLocale(locale), { maximumFractionDigits: 6 }).format(value)
    } catch {
        return String(value)
    }
}

/** Name of a currency in the given language ("US Dollar", "الدولار الأمريكي"). Falls back to the code. */
export const currencyName = (code: string, locale: string): string => {
    try {
        return new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code
    } catch {
        return code
    }
}
