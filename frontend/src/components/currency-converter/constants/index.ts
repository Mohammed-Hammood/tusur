/**
 * ISO 4217 codes the converter offers (the ones the free rates APIs publish).
 * Names are not stored here: `currencyName()` asks the browser (Intl.DisplayNames),
 * so every currency is named in the language of the page without extra translations.
 */
export const CURRENCY_CODES: readonly string[] = [
    "AED", "AFN", "ALL", "AMD", "ANG", "AOA", "ARS", "AUD", "AWG", "AZN",
    "BAM", "BBD", "BDT", "BGN", "BHD", "BIF", "BMD", "BND", "BOB", "BRL",
    "BSD", "BTN", "BWP", "BYN", "BZD", "CAD", "CDF", "CHF", "CLP", "CNY",
    "COP", "CRC", "CUP", "CVE", "CZK", "DJF", "DKK", "DOP", "DZD", "EGP",
    "ERN", "ETB", "EUR", "FJD", "FKP", "GBP", "GEL", "GHS", "GIP", "GMD",
    "GNF", "GTQ", "GYD", "HKD", "HNL", "HTG", "HUF", "IDR", "ILS", "INR",
    "IQD", "IRR", "ISK", "JMD", "JOD", "JPY", "KES", "KGS", "KHR", "KMF",
    "KRW", "KWD", "KYD", "KZT", "LAK", "LBP", "LKR", "LRD", "LSL", "LYD",
    "MAD", "MDL", "MGA", "MKD", "MMK", "MNT", "MOP", "MRU", "MUR", "MVR",
    "MWK", "MXN", "MYR", "MZN", "NAD", "NGN", "NIO", "NOK", "NPR", "NZD",
    "OMR", "PAB", "PEN", "PGK", "PHP", "PKR", "PLN", "PYG", "QAR", "RON",
    "RSD", "RUB", "RWF", "SAR", "SBD", "SCR", "SDG", "SEK", "SGD", "SHP",
    "SLE", "SOS", "SRD", "SSP", "STN", "SYP", "SZL", "THB", "TJS", "TMT",
    "TND", "TOP", "TRY", "TTD", "TWD", "TZS", "UAH", "UGX", "USD", "UYU",
    "UZS", "VES", "VND", "VUV", "WST", "XAF", "XCD", "XOF", "XPF", "YER",
    "ZAR", "ZMW",
]


export const DEFAULT_CURRENCY_FROM = "USD"
export const DEFAULT_CURRENCY_TO = "EUR"

/** How many conversions are kept (and shown) in the history. */
export const CURRENCY_HISTORY_LIMIT = 10

/** How many decimals the result shows: "auto" picks by size, a number is fixed. */
export const CURRENCY_DECIMALS = ["auto", "0", "2", "4", "6"] as const

/** Shown as quick conversions under the result. */
export const POPULAR_CURRENCIES: readonly string[] = [
    "USD", "EUR", "GBP", "JPY", "CNY", "CHF", "CAD", "AUD", "AED", "SAR", "TRY", "RUB", "INR", "EGP", "IQD",
]

/** The largest amount that can be typed (keeps the result inside the safe number range). */
export const CURRENCY_MAX_AMOUNT = 1e12
/** Longest amount that can be typed (characters). */
export const CURRENCY_AMOUNT_MAX_LENGTH = 15

/** Rates are fresh for 30 minutes (the free sources update once a day). */
export const RATES_STALE_MS = 30 * 60 * 1000
/** A source that does not answer within this time is skipped. */
export const RATES_REQUEST_TIMEOUT_MS = 8000

/** "Clear" asks again for this long before it empties the history. */
export const CLEAR_CONFIRM_MS = 3000
