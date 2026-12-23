import { request, type QueryCtx } from "@/shared/api/request"
import { MAPS_API } from "../constants/maps-constants"
import { roundCoordinate } from "../lib/places"
import type { MapsLanguageT, PlaceT, ReverseResponseT, SearchResponseT } from "../types/maps-types"

/** The address of the suggestions for `q`, biased to `near` (the query key: one cache entry per address). */
export const searchUrl = (q: string, near: { lat: number; lng: number } | null, language: MapsLanguageT) => {
    const params = new URLSearchParams({ q, lang: language })
    if (near) {
        params.set("lat", String(near.lat))
        params.set("lng", String(near.lng))
    }
    return `${MAPS_API.search}?${params}`
}

/** The address of "What's here?" at a point (rounded, so nearby clicks share the cache). */
export const reverseUrl = (lat: number, lng: number, language: MapsLanguageT) =>
    `${MAPS_API.reverse}?${new URLSearchParams({ lat: String(roundCoordinate(lat)), lng: String(roundCoordinate(lng)), lang: language })}`

/** The search suggestions (`queryKey[0]` is a `searchUrl`). */
export const fetchPlaces = async ({ queryKey, signal }: QueryCtx): Promise<PlaceT[]> =>
    (await request<SearchResponseT>(queryKey[0], { signal })).results

/** The place at a point, or null where there is no address (`queryKey[0]` is a `reverseUrl`). */
export const fetchPlaceAt = async ({ queryKey, signal }: QueryCtx): Promise<PlaceT | null> =>
    (await request<ReverseResponseT>(queryKey[0], { signal })).place
