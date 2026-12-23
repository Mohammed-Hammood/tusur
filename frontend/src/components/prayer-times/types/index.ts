export * from "./prayer-times";

export type PrayerTimesFiltersT = {
    country: string;
    city: string;
    method: number;
}

/** One saved search. */
export type PrayerTimesHistoryItemT = PrayerTimesFiltersT & {
    id: string;
    created: string;
}
