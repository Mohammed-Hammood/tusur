/**
 * Calculation methods of the prayer-times API (aladhan.com).
 * The saved filter and the select use the position in this list; `id` is what the API expects
 * (the API has no method 6, so the ids after the 6th item are shifted by one).
 * `name` is the English name and the fallback text of the `method_<index>` key in prayer-times.json.
 */
export const PRAYER_METHODS: { id: number; name: string }[] = [
    { id: 0, name: "Shia Ithna-Ansari" },
    { id: 1, name: "University of Islamic Sciences, Karachi" },
    { id: 2, name: "Islamic Society of North America" },
    { id: 3, name: "Muslim World League" },
    { id: 4, name: "Umm Al-Qura University, Makkah" },
    { id: 5, name: "Egyptian General Authority of Survey" },
    { id: 7, name: "Institute of Geophysics, University of Tehran" },
    { id: 8, name: "Gulf Region" },
    { id: 9, name: "Kuwait" },
    { id: 10, name: "Qatar" },
    { id: 11, name: "Majlis Ugama Islam Singapura, Singapore" },
    { id: 12, name: "Union Organization islamic de France" },
    { id: 13, name: "Diyanet İşleri Başkanlığı, Turkey" },
    { id: 14, name: "Spiritual Administration of Muslims of Russia" },
    { id: 15, name: "Moonsighting Committee Worldwide" },
    { id: 16, name: "Dubai (unofficial)" },
]

/** The prayers shown on the page, in the order of the day. */
export const PRAYER_NAMES = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Sunset", "Maghrib", "Isha"] as const
export type PrayerNameT = typeof PRAYER_NAMES[number]
