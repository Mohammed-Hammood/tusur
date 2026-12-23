"use client"
import { useQuery } from "@tanstack/react-query"
import { fetchHadithCounts, HadithUrls } from "../api/hadith-api"
import { useHadithStore, useHadithViewStore } from "../store"

/** While every book is searched: how many hadith of each book match (the books with matches, in their order). */
export function useHadithCounts() {
    const loaded = useHadithStore((state) => state.loaded)
    const tradition = useHadithStore((state) => state.traditionFilter)
    const level = useHadithStore((state) => state.level)
    const query = useHadithViewStore((state) => state.query)
    const translated = useHadithViewStore((state) => state.translated)
    const narrator = useHadithViewStore((state) => state.narrator)
    const searching = useHadithViewStore((state) => state.allBooks && !state.savedOnly)
    return useQuery({
        queryKey: [HadithUrls.counts({ tradition, q: query, level, translated, narrator })],
        queryFn: fetchHadithCounts,
        enabled: loaded && searching,
    })
}
