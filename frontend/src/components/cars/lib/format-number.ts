const formats = new Map<string, Intl.NumberFormat>()

/**
 * A whole or decimal number with Western digits in every language (like the other mini-apps).
 * No thousands separator by default (years, cc, hp); pass `grouped` for amounts such as prices.
 */
export function formatNumber(value: number, locale: string, grouped = false): string {
    const key = `${locale}:${grouped}`
    let format = formats.get(key)
    if (!format) {
        format = new Intl.NumberFormat(`${locale}-u-nu-latn`, { useGrouping: grouped })
        formats.set(key, format)
    }
    return format.format(value)
}
