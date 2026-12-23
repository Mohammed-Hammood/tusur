import type { TFunction } from "i18next"

/** "Asia/Baghdad" -> "timezone_asia_baghdad": the translation key of a time zone's name (common.json). */
export const timeZoneKey = (timeZone: string): string =>
    `timezone_${timeZone.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`

/** The current UTC offset of the zone ("GMT+3"), or "" when the browser does not know the zone. */
export function timeZoneOffset(timeZone: string, language: string): string {
    try {
        const parts = new Intl.DateTimeFormat(language, { timeZone, timeZoneName: "shortOffset" }).formatToParts(new Date())
        return parts.find((part) => part.type === "timeZoneName")?.value ?? ""
    } catch {
        return ""
    }
}

/**
 * The name of a time zone for people: its translated city ("Asia/Baghdad" -> "Baghdad" / "بغداد") and its
 * offset ("Baghdad (GMT+3)"). A zone without a translation shows the last part of its id ("New York").
 */
export function timeZoneLabel(timeZone: string, t: TFunction, language: string): string {
    const fallback = (timeZone.split("/").pop() ?? timeZone).replaceAll("_", " ")
    const name = t(timeZoneKey(timeZone), { ns: "common", defaultValue: fallback })
    const offset = timeZoneOffset(timeZone, language)
    return offset ? `${name} (${offset})` : name
}
