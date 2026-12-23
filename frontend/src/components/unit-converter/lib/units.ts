import { UNIT_VALUE_MAX_LENGTH, unitCategory, type UnitCategoryT, type UnitDefT } from "../constants"
import type { UnitDecimalsT } from "../types"

const toBase = (unit: UnitDefT, value: number): number => (unit.toBase ? unit.toBase(value) : value * (unit.factor ?? 1))
const fromBase = (unit: UnitDefT, value: number): number => (unit.fromBase ? unit.fromBase(value) : value / (unit.factor ?? 1))

/** The unit of a category (undefined when the id is not one of its units). */
export const findUnit = (category: UnitCategoryT, id: string): UnitDefT | undefined =>
    unitCategory(category).units.find(unit => unit.id === id)

/** `value` in `from` → the same quantity in `to`. Everything goes through the category's base unit. */
export function convertUnit(category: UnitCategoryT, value: number, from: string, to: string): number | null {
    const a = findUnit(category, from)
    const b = findUnit(category, to)
    if (!a || !b) return null
    if (a.id === b.id) return value
    const result = fromBase(b, toBase(a, value))
    return Number.isFinite(result) ? result : null
}

/** True when 1 `from` = k `to` for one k (most units). Not for temperature (offsets) or L/100 km (inverse). */
export const isLinear = (category: UnitCategoryT, from: string, to: string): boolean =>
    !findUnit(category, from)?.toBase && !findUnit(category, to)?.toBase

/**
 * Keeps what a number can contain: one leading "-", digits, one dot ("1,5" and "1.5" both work)
 * and an exponent ("1e-9"); at most UNIT_VALUE_MAX_LENGTH characters.
 */
export function sanitizeValue(raw: string): string {
    let text = raw.replace(/,/g, ".").replace(/[^0-9.eE+-]/g, "").toLowerCase()
    const negative = text.startsWith("-")
    text = text.replace(/^[-+]+/, "")
    const [mantissa, ...exponentParts] = text.split("e")
    const [integer, ...decimals] = mantissa.replace(/[+-]/g, "").split(".")
    let clean = decimals.length > 0 ? `${integer}.${decimals.join("")}` : integer
    if (exponentParts.length > 0) {
        const exponent = exponentParts.join("")
        clean += `e${exponent.replace(/(?!^)[+-]/g, "").replace(/^([+-]?)(\d{0,3}).*$/, "$1$2")}`
    }
    return `${negative ? "-" : ""}${clean}`.slice(0, UNIT_VALUE_MAX_LENGTH)
}

/** "", "-", "." and "1e" are 0 until the number is complete. */
export function parseValue(text: string): number {
    const value = Number(text)
    return Number.isFinite(value) ? value : 0
}

/** Latin digits in every language, so what is shown matches what is typed. */
const numberLocale = (locale: string) => `${locale}-u-nu-latn`

/**
 * "auto": up to 10 significant digits, and scientific notation for very big or very small values
 * (1 light year = 9.46073047258E15 m, 1 nm = 1E-9 m); otherwise the number of decimals the user chose.
 */
export function formatUnitNumber(value: number, locale: string, decimals: UnitDecimalsT = "auto"): string {
    if (!Number.isFinite(value)) return "—"
    const abs = Math.abs(value)
    let options: Intl.NumberFormatOptions
    if (decimals !== "auto") {
        options = { minimumFractionDigits: Number(decimals), maximumFractionDigits: Number(decimals) }
    } else if (abs !== 0 && (abs >= 1e15 || abs < 1e-6)) {
        options = { notation: "scientific", maximumSignificantDigits: 10 }
    } else {
        options = { maximumSignificantDigits: 10 }
    }
    try {
        return new Intl.NumberFormat(numberLocale(locale), options).format(value)
    } catch {
        return String(value)
    }
}

/** The value as the user typed it, with digit grouping ("1,250.5"). */
export function formatUnitValue(value: number, locale: string): string {
    return formatUnitNumber(value, locale, "auto")
}
