"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants";
import { loadSavedData } from "@/shared/lib/persisted-store";
import { PRAYER_METHODS } from "../constants"
import { fetchCities, fetchPrayerTimes as queryFn } from "./prayer-times-api"
import { usePrayerTimesStore } from "../store";
import type { PrayerTimesDataT, PrayerTimesHistoryItemT } from "../types";

export type PrayerFiltersT = {
    country: string | null
    city: string | null
    method: number
}

const DEFAULT_FILTERS: PrayerFiltersT = { country: null, city: null, method: 0 }

const pad = (value: number): string => String(value).padStart(2, "0")
/** A stable empty list while the cities are loading. */
const NO_COUNTRIES: { country: string; cities: string[] }[] = []

/**
 * State of the prayer-times page:
 * - the filters (school, country, city), saved on this device (`usePrayerTimesStore`);
 * - the history: the last searches (country + city + school), saved there too;
 * - the prayer times of the selected city.
 */
export const PrayerTimesQuery = () => {
    const [filters, setFilters] = useState<PrayerFiltersT>(DEFAULT_FILTERS)
    const [history, setHistory] = useState<PrayerTimesHistoryItemT[]>([])
    // localStorage exists only in the browser: the saved data is read after mount, so the server and client HTML match.
    const [ready, setReady] = useState<boolean>(false)

    useEffect(() => {
        void loadSavedData(usePrayerTimesStore).then(() => {
            const saved = usePrayerTimesStore.getState()
            setFilters({ country: saved.country, city: saved.city, method: saved.method })
            setHistory(saved.history)
            setReady(true)
        })
    }, [])

    // The list of cities of every country: downloaded once, then kept in the query cache for the whole visit.
    const { data: countries = NO_COUNTRIES } = useQuery({
        queryKey: [Endpoints.getCities],
        queryFn: fetchCities,
        staleTime: Infinity,
        gcTime: Infinity,
        retry: false,
    })

    const { country, city, method } = filters

    const cities = useMemo<string[]>(
        () => countries.find(item => item.country === country)?.cities ?? [],
        [countries, country],
    )

    /** Applies the filters and saves them. A complete search (country + city) is added to the history. */
    const applyFilters = useCallback((next: PrayerFiltersT) => {
        setFilters(next)
        const store = usePrayerTimesStore.getState()
        store.setFilters(next)
        if (next.country && next.city) {
            setHistory(store.addHistory({ country: next.country, city: next.city, method: next.method }))
        }
    }, [])

    const setMethod = (value: number) => applyFilters({ ...filters, method: value })
    /** A new country clears the city (the city list belongs to the country). */
    const setCountry = (value: string | null) => applyFilters({ ...filters, country: value, city: null })
    const setCity = (value: string | null) => applyFilters({ ...filters, city: value })
    const resetFilters = () => applyFilters(DEFAULT_FILTERS)

    const removeFromHistory = (id: string) => setHistory(usePrayerTimesStore.getState().removeHistory(id))
    const clearHistory = () => setHistory(usePrayerTimesStore.getState().clearHistory())

    const now = new Date()
    const date = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`
    // the select keeps the position in the list, the API needs the id of the method
    const url = Endpoints.timesPrayer({ date, city, method: PRAYER_METHODS[method]?.id ?? 0, country })

    const { isLoading, isFetching, isError, data } = useQuery({
        queryKey: [url],
        queryFn,
        enabled: ready && !!city,
        initialData: null as PrayerTimesDataT | null,
        retry: false,
    })

    return {
        ready,
        filters,
        country,
        city,
        method,
        cities,
        history,
        times: data?.timings ?? null,
        meta: data?.meta ?? null,
        hijriDate: data?.date?.hijri ?? null,
        isError,
        isLoading: data ? isLoading : isFetching,
        applyFilters,
        setMethod,
        setCountry,
        setCity,
        resetFilters,
        removeFromHistory,
        clearHistory,
    }
}

export type PrayerTimesT = ReturnType<typeof PrayerTimesQuery>
