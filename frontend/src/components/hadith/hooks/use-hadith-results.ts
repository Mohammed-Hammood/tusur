"use client"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { fetchHadithByIds, fetchHadithPage, HadithUrls } from "../api/hadith-api"
import { useHadithStore, useHadithViewStore } from "../store"
import { useListPage } from "./use-list-page"
import { useSavedHadith } from "./use-saved-hadith"
import type { HadithT } from "../types"

export type HadithResultsT = {
    items: HadithT[]
    /** Every hadith that matches, on every page. */
    total: number
    /** The page shown, counting from 0 (always 0 for the saved hadith: they are listed on one page). */
    page: number
    /** Hadith in one page. */
    pageSize: number
    setPage: (page: number) => void
    /** The page has more than one page of results (the saved hadith never do). */
    paged: boolean
    isLoading: boolean
    /** Another page is being read: the previous one stays shown until it arrives. */
    isChangingPage: boolean
    isError: boolean
    retry: () => void
}

/** The hadith to list: one page of the chosen book after the filters, or the saved hadith. */
export function useHadithResults(): HadithResultsT {
    const loaded = useHadithStore((state) => state.loaded)
    const { ids: savedIds, isLoading: isSavedLoading } = useSavedHadith()
    const savedOnly = useHadithViewStore((state) => state.savedOnly)
    const { filters, page, setPage } = useListPage()
    // admins read past the browser's copy of the lists, so their corrections show after a reload
    const { isAdmin } = useAuth()

    const list = useQuery({
        queryKey: ["hadith-page", filters, page],
        queryFn: ({ signal }) => fetchHadithPage({ ...filters, page }, signal, isAdmin),
        enabled: loaded && !savedOnly,
        // the page shown stays until the next one arrives (no skeleton between pages)
        placeholderData: keepPreviousData,
    })

    const saved = useQuery({
        queryKey: [HadithUrls.byIds(savedIds)],
        queryFn: (context) => fetchHadithByIds(context, isAdmin),
        enabled: loaded && savedOnly && !isSavedLoading && savedIds.length > 0,
    })

    if (savedOnly) {
        return {
            items: savedIds.length > 0 ? (saved.data?.items ?? []) : [],
            total: savedIds.length,
            page: 0,
            pageSize: filters.limit,
            setPage: () => undefined,
            paged: false,
            isLoading: !loaded || isSavedLoading || (savedIds.length > 0 && saved.isLoading),
            isChangingPage: false,
            isError: saved.isError,
            retry: () => void saved.refetch(),
        }
    }

    const total = list.data?.total ?? 0
    return {
        items: list.data?.items ?? [],
        total,
        page,
        pageSize: filters.limit,
        setPage,
        paged: total > (list.data?.items.length ?? 0) || page > 0,
        isLoading: !loaded || list.isLoading,
        isChangingPage: list.isPlaceholderData,
        isError: list.isError,
        retry: () => void list.refetch(),
    }
}
