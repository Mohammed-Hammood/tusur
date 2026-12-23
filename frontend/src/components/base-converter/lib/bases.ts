/**
 * Numbers in any base from 2 to 36: reading, writing and the steps of a conversion.
 * Exact: whole parts are BigInt, fractions are kept as numerator / denominator, so nothing is lost until a fraction
 * is written in a base where it does not end (then it is cut at `precision` digits).
 */

/** BigInt zero (the project targets ES2017, where `0n` cannot be written). */
export const ZERO = BigInt(0)

export const MIN_BASE = 2
export const MAX_BASE = 36
/** The digits of every base: base b uses the first b of them. */
export const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
/** Longer input is refused (a very long number would make the page slow). */
export const MAX_INPUT_LENGTH = 600

export const isBase = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value >= MIN_BASE && value <= MAX_BASE

/** An exact number: ±(whole + num / den), with 0 <= num < den. */
export type ExactNumberT = { negative: boolean; whole: bigint; num: bigint; den: bigint }

export type ParseErrorT =
    | { kind: "empty" }
    | { kind: "length" }
    | { kind: "format" }
    | { kind: "digit"; char: string }

export type ParseResultT = { ok: true; value: ExactNumberT } | { ok: false; error: ParseErrorT }

const PREFIXES: Record<string, number> = { "0b": 2, "0o": 8, "0x": 16 }

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits -> 0-9, the Arabic decimal point (٫) -> ".". */
const toLatinDigits = (text: string): string =>
    text
        .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0))
        .replace(/٫/g, ".")

const gcd = (a: bigint, b: bigint): bigint => {
    while (b) [a, b] = [b, a % b]
    return a
}

/** The value of a string of digits in `base` (already checked). */
const digitsValue = (digits: string, base: number): bigint => {
    const b = BigInt(base)
    let value = ZERO
    for (const char of digits) value = value * b + BigInt(DIGITS.indexOf(char))
    return value
}

/**
 * Text -> exact number. Accepts a sign, one point, any case, spaces and "_" between digits, the prefix of the base
 * (0b, 0o, 0x), Arabic and Persian digits, and the "…" that marks a fraction that was cut.
 */
export function parseNumber(text: string, base: number): ParseResultT {
    if (text.length > MAX_INPUT_LENGTH) return { ok: false, error: { kind: "length" } }
    let s = toLatinDigits(text).replace(/[\s_']/g, "").replace(/(…|\.\.\.)$/, "").toUpperCase()
    let negative = false
    if (s.startsWith("-") || s.startsWith("+")) {
        negative = s[0] === "-"
        s = s.slice(1)
    }
    const prefix = s.slice(0, 2).toLowerCase()
    if (PREFIXES[prefix] === base) s = s.slice(2)
    if (!s || s === ".") return { ok: false, error: { kind: s ? "format" : "empty" } }

    const parts = s.split(".")
    if (parts.length > 2) return { ok: false, error: { kind: "format" } }
    const [wholeDigits, fractionDigits = ""] = parts
    const allowed = DIGITS.slice(0, base)
    for (const char of wholeDigits + fractionDigits) {
        if (!allowed.includes(char)) {
            return { ok: false, error: DIGITS.includes(char) || /[A-Z0-9]/.test(char) ? { kind: "digit", char } : { kind: "format" } }
        }
    }

    const whole = wholeDigits ? digitsValue(wholeDigits, base) : ZERO
    let num = fractionDigits ? digitsValue(fractionDigits, base) : ZERO
    let den = BigInt(base) ** BigInt(fractionDigits.length)
    const divisor = num ? gcd(num, den) : den
    num /= divisor
    den /= divisor
    return { ok: true, value: { negative: negative && (whole !== ZERO || num !== ZERO), whole, num, den } }
}

export type FormatOptionsT = {
    /** At most this many digits after the point. */
    precision: number
    lowercase?: boolean
}

/** The number written in `base`. `cut`: the fraction does not end in this base and was cut at `precision` digits. */
export function formatNumber(value: ExactNumberT, base: number, { precision, lowercase = false }: FormatOptionsT): { text: string; cut: boolean } {
    const b = BigInt(base)
    let text = value.whole.toString(base).toUpperCase()
    let num = value.num
    let fraction = ""
    while (num !== ZERO && fraction.length < precision) {
        num *= b
        fraction += DIGITS[Number(num / value.den)]
        num %= value.den
    }
    const cut = num !== ZERO
    if (fraction) text += `.${fraction}`
    if (value.negative && text.replace(/[0.]/g, "") !== "") text = `-${text}`
    return { text: lowercase ? text.toLowerCase() : text, cut }
}

/** Digits in groups, for reading: 3 in bases 8 and 10, 4 in the others ("1001 1100"). The whole part is grouped from the point leftwards. */
export function groupDigits(text: string, base: number): string {
    const size = base === 8 || base === 10 ? 3 : 4
    const match = /^(-?)([^.]*)(?:\.(.*))?$/.exec(text)
    if (!match) return text
    const [, sign, whole, fraction] = match
    const head = whole.length % size || size
    const groupedWhole = [whole.slice(0, head), ...(whole.slice(head).match(new RegExp(`.{1,${size}}`, "g")) ?? [])].join(" ")
    const groupedFraction = fraction === undefined ? "" : `.${(fraction.match(new RegExp(`.{1,${size}}`, "g")) ?? []).join(" ")}`
    return sign + groupedWhole + groupedFraction
}

/** The digits a base uses, written out ("0 1 2 … 9 A B"). */
export const digitList = (base: number): string => DIGITS.slice(0, base).split("").join(" ")

/** "0–7", "0–9, A–F", "0–9, A" (base 11). */
export function digitsRange(base: number): string {
    if (base <= 10) return `0–${base - 1}`
    return base === 11 ? "0–9, A" : `0–9, A–${DIGITS[base - 1]}`
}

const SUPERSCRIPT: Record<string, string> = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" }
const SUBSCRIPT: Record<string, string> = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" }
export const superscript = (n: number): string => [...String(n)].map(c => SUPERSCRIPT[c] ?? c).join("")
export const subscript = (n: number): string => [...String(n)].map(c => SUBSCRIPT[c] ?? c).join("")

/** The first place values of a base: 1, b, b², b³, b⁴. */
export const placeValues = (base: number, count = 5): string[] =>
    Array.from({ length: count }, (_, i) => (BigInt(base) ** BigInt(i)).toString())

// ---------------------------------------------------------------------------------------------------------------
// Steps

/** At most this many digits are shown as a sum of place values. */
export const MAX_SUM_DIGITS = 24
/** At most this many divisions / multiplications are shown. */
export const MAX_STEP_LINES = 40

/** One term of "digit × base^power". `value`: its value in base 10 (exact for whole parts). */
export type PlaceTermT = { digit: string; digitValue: number; power: number; value: string }

/**
 * A number of `base` as the sum of its digits times their place values, for the steps to base 10.
 * null when there are too many digits to show.
 */
export function placeValueTerms(text: string, base: number, precision: number): PlaceTermT[] | null {
    const parsed = parseNumber(text, base)
    if (!parsed.ok) return null
    const s = toLatinDigits(text).replace(/[\s_']/g, "").replace(/(…|\.\.\.)$/, "").toUpperCase().replace(/^[-+]/, "")
    const body = PREFIXES[s.slice(0, 2).toLowerCase()] === base ? s.slice(2) : s
    const [wholeDigits, fractionDigits = ""] = body.split(".")
    const whole = wholeDigits.replace(/^0+(?=.)/, "")
    if (whole.length + fractionDigits.length > MAX_SUM_DIGITS) return null
    const b = BigInt(base)
    const terms: PlaceTermT[] = []
    ;[...whole].forEach((digit, i) => {
        const power = whole.length - 1 - i
        const digitValue = DIGITS.indexOf(digit)
        terms.push({ digit, digitValue, power, value: (BigInt(digitValue) * b ** BigInt(power)).toString() })
    })
    ;[...fractionDigits].forEach((digit, i) => {
        const digitValue = DIGITS.indexOf(digit)
        const den = b ** BigInt(i + 1)
        const exact = { negative: false, whole: BigInt(digitValue) / den, num: BigInt(digitValue) % den, den }
        const { text: value, cut } = formatNumber(exact, 10, { precision })
        terms.push({ digit, digitValue, power: -(i + 1), value: cut ? `${value}…` : value })
    })
    return terms
}

export type DivisionStepT = { dividend: string; quotient: string; remainder: number; digit: string }

/** The repeated division of a whole number by `base`; the remainders, read from the last one up, are its digits. null: too many steps. */
export function divisionSteps(whole: bigint, base: number): DivisionStepT[] | null {
    const b = BigInt(base)
    const steps: DivisionStepT[] = []
    let n = whole
    do {
        if (steps.length >= MAX_STEP_LINES) return null
        const remainder = Number(n % b)
        steps.push({ dividend: n.toString(), quotient: (n / b).toString(), remainder, digit: DIGITS[remainder] })
        n /= b
    } while (n > ZERO)
    return steps
}

export type MultiplicationStepT = { fraction: string; product: string; digit: string }

/**
 * The repeated multiplication of a fraction (num / den) by `base`; the whole part of each product is the next digit.
 * Values are written in base 10. At most `limit` steps.
 */
export function multiplicationSteps(num: bigint, den: bigint, base: number, limit: number, precision: number): MultiplicationStepT[] {
    const b = BigInt(base)
    const decimal = (n: bigint) => {
        const { text, cut } = formatNumber({ negative: false, whole: n / den, num: n % den, den }, 10, { precision })
        return cut ? `${text}…` : text
    }
    const steps: MultiplicationStepT[] = []
    let n = num
    while (n !== ZERO && steps.length < limit) {
        const product = n * b
        steps.push({ fraction: decimal(n), product: decimal(product), digit: DIGITS[Number(product / den)] })
        n = product % den
    }
    return steps
}
