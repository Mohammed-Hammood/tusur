const formats = new Map<string, Intl.ListFormat>()

/** "A, B and C" in the language of the page ("A، B و C" in Arabic). */
export function formatList(items: readonly string[], locale: string): string {
    let format = formats.get(locale)
    if (!format) {
        format = new Intl.ListFormat(locale, { style: "long", type: "conjunction" })
        formats.set(locale, format)
    }
    return format.format(items)
}
