// Unit tests of the calendar: Hijri dates, events of a year, the month grid, the .ics file and the saved data.
// Run: npm run test:calendar
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dayFromKey, dayKey } from "../src/components/calendar/lib/days.ts"
import { filterOccurrences, findNextOccurrence, getYearOccurrences, yearsSince } from "../src/components/calendar/lib/events.ts"
import { CALENDAR_EVENTS } from "../src/components/calendar/lib/events-data.ts"
import { hijriOnDate, hijriToDate } from "../src/components/calendar/lib/hijri.ts"
import { buildIcs } from "../src/components/calendar/lib/ics.ts"
import { buildMonthGrid } from "../src/components/calendar/lib/month-grid.ts"
import { calendarDefaults, repairCalendarData } from "../src/components/calendar/lib/saved-data.ts"
import { formatCalendarDay } from "../src/shared/lib/datetime.ts"

const LOCALES = ["en", "ar", "fa", "es", "ru"]
const daysOf = (events, id) => events.filter((event) => event.eventId === id).map(({ dateKey, school }) => `${dateKey} ${school}`)

test("Hijri dates follow Umm al-Qura, and the offset moves the start of the month", () => {
    assert.deepEqual(hijriOnDate(dayFromKey("2024-03-11"), 0), { year: 1445, month: 9, day: 1 })
    assert.deepEqual(hijriOnDate(dayFromKey("2024-03-12"), 1), { year: 1445, month: 9, day: 1 })
})

test("a Hijri date and its Gregorian day lead to each other, over the whole range", () => {
    for (let year = 1900; year <= 2100; year += 7) {
        for (const offset of [-2, 0, 1]) {
            const key = `${year}-08-23`
            assert.equal(dayKey(hijriToDate(hijriOnDate(dayFromKey(key), offset), offset)), key)
        }
    }
    assert.equal(hijriToDate({ year: 1445, month: 13, day: 1 }, 0), null)
    assert.equal(hijriToDate({ year: 1445, month: 8, day: 30 }, 0), null) // Sha'ban 1445 had 29 days
})

test("each tradition counts with its own offset; with the same offset they share the day", () => {
    assert.deepEqual(daysOf(getYearOccurrences(2024, 0, 1), "ramadan_start"), ["2024-03-11 sunni", "2024-03-12 shia"])
    assert.deepEqual(daysOf(getYearOccurrences(2024, 0, 0), "ramadan_start"), ["2024-03-11 both"])
})

test("an event is not listed before it happened", () => {
    assert.deepEqual(daysOf(getYearOccurrences(1938, 0, 1), "ww2_start"), [])
    assert.deepEqual(daysOf(getYearOccurrences(1939, 0, 1), "ww2_start"), ["1939-09-01 both"])
    const [moon] = getYearOccurrences(2026, 0, 1).filter((event) => event.eventId === "moon_landing")
    assert.equal(yearsSince(moon), 57)
})

test("filters and the next event", () => {
    const events = getYearOccurrences(2026, 0, 1)
    const all = ["islamic", "history", "general"]
    assert.ok(filterOccurrences(events, { school: "sunni", categories: all, query: "" }, String).every((event) => event.school !== "shia"))
    assert.deepEqual(filterOccurrences(events, { school: "all", categories: all, query: " WW2 " }, String).map((event) => event.eventId), ["ww2_start", "ww2_end"])
    assert.equal(findNextOccurrence("2026-12-26", 0, 1, { school: "all", categories: ["general"] }).dateKey, "2027-01-01")
})

test("the grid has whole weeks, starts on the chosen day and holds the month once", () => {
    for (const weekStart of [6, 0, 1]) {
        for (let month = 0; month < 12; month++) {
            const grid = buildMonthGrid(2026, month, weekStart)
            assert.equal(grid.length % 7, 0)
            assert.equal(grid[0].date.getUTCDay(), weekStart)
            assert.equal(grid.filter((day) => day.inMonth).length, new Date(Date.UTC(2026, month + 1, 0)).getUTCDate())
        }
    }
})

test("the .ics file: all-day events, escaped text, lines of at most 75 bytes", () => {
    const ics = buildIcs([{ uid: "a", dateKey: "2026-12-31", title: "عيد, " + "ا".repeat(80) }], "Calendar", new Date(0))
    assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\n/)
    assert.match(ics, /\\,/)
    assert.ok(ics.split("\r\n").every((line) => Buffer.byteLength(line) <= 75))
})

test("saved data: nothing or broken values give the defaults, valid data is kept", () => {
    for (const saved of [undefined, null, "broken", 42, []]) assert.deepEqual(repairCalendarData(saved), calendarDefaults())
    const valid = { sunniOffset: -1, shiaOffset: 2, weekStart: 6, school: "shia", categories: ["history"] }
    assert.deepEqual(repairCalendarData(valid), valid)
    assert.deepEqual(repairCalendarData({ sunniOffset: 9, shiaOffset: "1", weekStart: 3, school: "x", categories: ["y"] }), { ...calendarDefaults(), sunniOffset: 2 })
})

test("dates stay Gregorian in Persian", () => {
    assert.match(formatCalendarDay(dayFromKey("2026-12-14"), "fa"), /2026/)
})

test("every language has the same keys, with a name for every event and Hijri month", () => {
    const [en, ...rest] = LOCALES.map((locale) => JSON.parse(readFileSync(new URL(`../public/locales/${locale}/calendar.json`, import.meta.url), "utf8")))
    for (const other of rest) assert.deepEqual(Object.keys(other), Object.keys(en))
    for (const { id } of CALENDAR_EVENTS) assert.ok(en[`event_${id}`], id)
    for (let month = 1; month <= 12; month++) assert.ok(en[`hijri_month_${month}`])
})
