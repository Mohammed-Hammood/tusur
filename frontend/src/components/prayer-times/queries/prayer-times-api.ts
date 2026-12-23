import { request, type QueryCtx } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { PrayerTimesDataT } from "../types";

/** A country and its cities (the filters pick the city of the selected country). */
export type CountryCitiesT = { country: string; cities: string[] }

/** The list of cities of every country. The route answers HTTP 200 and puts its status in the body. */
export const fetchCities = async ({ signal }: QueryCtx) => {
    const res = await request<{ data: CountryCitiesT[] }>(Endpoints.getCities, { signal, checkBodyStatus: true })
    return res.data
}

export const fetchPrayerTimes = async ({ queryKey }: QueryCtx) => {
    const res = await request<{ data?: PrayerTimesDataT }>(queryKey[0])

    // An unknown city gives no timings: show an error instead of an empty page.
    if (!res.data?.timings) {
        throw new Error("City not found")
    }

    return res.data
}
