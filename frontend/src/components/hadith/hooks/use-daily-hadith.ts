"use client"
import { useQuery } from "@tanstack/react-query"
import { fetchDailyHadith } from "../api/hadith-api"

/** Today in UTC ("2026-12-16"): the day the API picks the hadith of. A new day reads a new one. */
const todayUtc = (): string => new Date().toISOString().slice(0, 10)

/** The hadith of the day in a book; nothing while no book is chosen. */
export function useDailyHadith(bookKey: string) {
    const day = todayUtc()
    return useQuery({
        queryKey: ["hadith-daily", bookKey, day],
        queryFn: ({ signal }) => fetchDailyHadith(bookKey, signal),
        enabled: Boolean(bookKey),
        staleTime: Infinity,
        retry: 1,
    })
}
