import type { CalendarEventT, CalendarSchoolT } from "../types"

const SHIA: CalendarSchoolT[] = ["shia"]
const SUNNI: CalendarSchoolT[] = ["sunni"]
const BOTH: CalendarSchoolT[] = ["sunni", "shia"]

const hijri = (
    id: string,
    month: number,
    day: number | "last",
    schools: CalendarSchoolT[],
    ahYear?: number,
): CalendarEventT => ({ kind: "hijri", category: "islamic", id, month, day, schools, ahYear })

const gregorian = (
    id: string,
    month: number,
    day: number,
    category: "history" | "general",
    extra: { year?: number; approximate?: boolean } = {},
): CalendarEventT => ({ kind: "gregorian", category, id, month, day, ...extra })

/**
 * Dates follow the common observance of each tradition; scholars and countries differ on some of them.
 * Translations live in calendar.json under the key `event_[id]`.
 * Hijri months: 1 Muharram, 2 Safar, 3 Rabi I, 4 Rabi II, 5 Jumada I, 6 Jumada II, 7 Rajab,
 * 8 Sha'ban, 9 Ramadan, 10 Shawwal, 11 Dhu al-Qa'dah, 12 Dhu al-Hijjah.
 */
export const CALENDAR_EVENTS: readonly CalendarEventT[] = [
    // Muharram
    hijri("new_year", 1, 1, BOTH),
    hijri("tasua", 1, 9, SHIA, 61),
    hijri("ashura_shia", 1, 10, SHIA, 61),
    hijri("ashura_sunni", 1, 10, SUNNI),
    hijri("sajjad_martyr", 1, 25, SHIA, 95),
    // Safar
    hijri("arbaeen", 2, 20, SHIA, 61),
    hijri("prophet_death_shia", 2, 28, SHIA, 11),
    hijri("hasan_martyrdom", 2, 28, SHIA, 50),
    hijri("ridha_martyrdom", 2, "last", SHIA, 203),
    // Rabi I
    hijri("hijra_night", 3, 1, SHIA, 1),
    hijri("askari_martyrdom", 3, 8, SHIA, 260),
    hijri("eid_zahra", 3, 9, SHIA),
    hijri("prophet_death_sunni", 3, 12, SUNNI, 11),
    hijri("mawlid_sunni", 3, 12, SUNNI),
    hijri("mawlid_shia", 3, 17, SHIA),
    // Jumada
    hijri("fatima_martyrdom", 6, 3, SHIA, 11),
    hijri("fatima_birth", 6, 20, SHIA),
    // Rajab
    hijri("baqir_birth", 7, 1, SHIA, 57),
    hijri("hadi_martyrdom", 7, 3, SHIA, 254),
    hijri("jawad_birth", 7, 10, SHIA, 195),
    hijri("ali_birth", 7, 13, SHIA),
    hijri("kadhim_martyrdom", 7, 25, SHIA, 183),
    hijri("isra_miraj", 7, 27, BOTH),
    hijri("mabath", 7, 27, SHIA),
    // Sha'ban
    hijri("hussain_birth", 8, 3, SHIA, 4),
    hijri("abbas_birth", 8, 4, SHIA, 26),
    hijri("sajjad_birth", 8, 5, SHIA, 38),
    hijri("mid_shaban", 8, 15, BOTH),
    hijri("mahdi_birth", 8, 15, SHIA, 255),
    // Ramadan
    hijri("ramadan_start", 9, 1, BOTH),
    hijri("hasan_birth", 9, 15, SHIA, 3),
    hijri("badr", 9, 17, BOTH, 2),
    hijri("ali_struck", 9, 19, SHIA, 40),
    hijri("ali_martyrdom", 9, 21, SHIA, 40),
    hijri("qadr_shia", 9, 23, SHIA),
    hijri("qadr_sunni", 9, 27, SUNNI),
    // Shawwal
    hijri("eid_fitr", 10, 1, BOTH),
    hijri("baqi_demolition", 10, 8, SHIA, 1344),
    hijri("sadiq_martyrdom", 10, 25, SHIA, 148),
    // Dhu al-Qa'dah, Dhu al-Hijjah
    hijri("ridha_birth", 11, 11, SHIA, 148),
    hijri("arafah", 12, 9, BOTH),
    hijri("eid_adha", 12, 10, BOTH),
    hijri("eid_ghadir", 12, 18, SHIA, 10),
    hijri("mubahala", 12, 24, SHIA, 10),

    // Holidays
    gregorian("new_year_gregorian", 1, 1, "general"),
    gregorian("iraq_army_day", 1, 6, "general", { year: 1921 }),
    gregorian("nowruz", 3, 21, "general", { approximate: true }),
    gregorian("labour_day", 5, 1, "general"),
    gregorian("iraq_national_day", 10, 3, "general", { year: 1932 }),
    gregorian("christmas", 12, 25, "general"),
    // World history
    gregorian("baghdad_fall", 2, 10, "history", { year: 1258 }),
    gregorian("constantinople", 5, 29, "history", { year: 1453 }),
    gregorian("granada", 1, 2, "history", { year: 1492 }),
    gregorian("ww1_start", 7, 28, "history", { year: 1914 }),
    gregorian("ww1_end", 11, 11, "history", { year: 1918 }),
    gregorian("caliphate_abolished", 3, 3, "history", { year: 1924 }),
    gregorian("ww2_start", 9, 1, "history", { year: 1939 }),
    gregorian("ve_day", 5, 8, "history", { year: 1945 }),
    gregorian("ww2_end", 9, 2, "history", { year: 1945 }),
    gregorian("un_founded", 10, 24, "history", { year: 1945 }),
    gregorian("moon_landing", 7, 20, "history", { year: 1969 }),
]
