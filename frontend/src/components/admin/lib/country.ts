/** Countries of the visitors (admin page): ISO codes from the API, shown as a flag and a translated name. */

const names = new Map<string, Intl.DisplayNames | null>()

/** "IQ" -> "Iraq" / "العراق" (in the page's language); the code itself when the browser does not know it. */
export function countryName(code: string, locale: string): string {
    if (!code) return ""
    if (!names.has(locale)) {
        try {
            names.set(locale, new Intl.DisplayNames([locale], { type: "region" }))
        } catch {
            names.set(locale, null)
        }
    }
    try {
        return names.get(locale)?.of(code.toUpperCase()) ?? code
    } catch {
        return code
    }
}

/** "IQ" -> 🇮🇶 (two regional indicator letters; some systems, e.g. Windows, show them as the letters). */
export function countryFlag(code: string): string {
    if (!/^[A-Za-z]{2}$/.test(code)) return ""
    return String.fromCodePoint(...[...code.toUpperCase()].map(letter => 0x1f1e6 + letter.charCodeAt(0) - 65))
}
