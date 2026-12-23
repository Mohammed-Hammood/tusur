/** What the prayer-times API returns for one day (only the fields the page uses). */
export type PrayerTimesDataT = {
    timings: TimingsT;
    meta?: {
        latitude: number;
        longitude: number;
        timezone: string;
    };
    date?: {
        readable?: string;
        hijri?: {
            date: string;
            day?: string;
            year?: string;
            month?: { number?: number; en?: string; ar?: string };
        };
    };
}
