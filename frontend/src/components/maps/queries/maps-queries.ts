"use client"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SEARCH_MIN_CHARS } from "../constants/maps-constants"
import type { MapsLanguageT, MarkerT } from "../types/maps-types"
import { fetchPlaceAt, fetchPlaces, reverseUrl, searchUrl } from "./maps-api"

/**
 * The suggestions for the typed text. A new text cancels the previous request (the query's `signal`),
 * and the previous suggestions stay on screen while the new ones load, so the list doesn't flicker.
 */
export const usePlaceSearch = (q: string, near: { lat: number; lng: number } | null, language: MapsLanguageT) => {
    const url = q.length >= SEARCH_MIN_CHARS ? searchUrl(q, near, language) : ""
    return useQuery({
        queryKey: [url],
        queryFn: fetchPlaces,
        enabled: url !== "",
        staleTime: 5 * 60_000,
        retry: false,
        placeholderData: keepPreviousData,
    })
}

/** The address of a clicked point; nothing to look up for a picked place (it has its own). */
export const usePlaceAt = (marker: MarkerT | null, language: MapsLanguageT) => {
    const url = marker && !marker.place ? reverseUrl(marker.lat, marker.lng, language) : ""
    return useQuery({
        queryKey: [url],
        queryFn: fetchPlaceAt,
        enabled: url !== "",
        staleTime: 24 * 60 * 60_000,
        retry: false,
    })
}
