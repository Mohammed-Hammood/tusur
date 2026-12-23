import { addDays, dayFromKey, dayKey } from "./days"

export type IcsItemT = {
    uid: string
    /** "YYYY-MM-DD" */
    dateKey: string
    title: string
    description?: string
}

const escapeText = (value: string) =>
    value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n")

/** Folds a line at 74 bytes (RFC 5545), never inside a character. */
function foldLine(line: string): string {
    const encoder = new TextEncoder()
    const parts: string[] = []
    let current = ""
    let bytes = 0
    for (const char of line) {
        const size = encoder.encode(char).length
        if (bytes + size > 74) {
            parts.push(current)
            current = char
            bytes = size
        } else {
            current += char
            bytes += size
        }
    }
    parts.push(current)
    return parts.join("\r\n ")
}

const compact = (dateKey: string) => dateKey.replaceAll("-", "")

const nextDayKey = (dateKey: string) => dayKey(addDays(dayFromKey(dateKey), 1))

/** The text of an .ics file with one all-day event per item. */
export function buildIcs(items: readonly IcsItemT[], calendarName: string, stamp: Date): string {
    const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//World Of Technology//Calendar//EN", `X-WR-CALNAME:${escapeText(calendarName)}`]
    for (const item of items) {
        lines.push(
            "BEGIN:VEVENT",
            `UID:${item.uid}@worldoftechnology.net`,
            `DTSTAMP:${dtstamp}`,
            `DTSTART;VALUE=DATE:${compact(item.dateKey)}`,
            `DTEND;VALUE=DATE:${compact(nextDayKey(item.dateKey))}`,
            `SUMMARY:${escapeText(item.title)}`,
        )
        if (item.description) lines.push(`DESCRIPTION:${escapeText(item.description)}`)
        lines.push("TRANSP:TRANSPARENT", "END:VEVENT")
    }
    lines.push("END:VCALENDAR")
    return `${lines.map(foldLine).join("\r\n")}\r\n`
}

/** Saves the text as an .ics file on the device. */
export function downloadIcs(filename: string, content: string): void {
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
