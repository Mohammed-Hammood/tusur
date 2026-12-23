"use client"
import { useEffect } from "react"
import { newsSearchOf, parseNewsSearch } from "../lib/news-url"
import { useNewsStore } from "../store"

/**
 * Reads the saved data (a shared link's view wins over it), then keeps the address bar in step with the view,
 * so it can always be copied and shared. Runs after mount, so the server and the first render match.
 */
export function useNewsUrlSync() {
    const ready = useNewsStore((state) => state.ready)

    useEffect(() => {
        useNewsStore.getState().load(parseNewsSearch(window.location.search))
    }, [])

    useEffect(() => {
        // before the saved data is read, the defaults would wipe the shared link's query
        if (!ready) return
        const writeUrl = () => {
            const query = newsSearchOf(useNewsStore.getState())
            const { pathname, search, hash } = window.location
            if (query !== search) window.history.replaceState(window.history.state, "", `${pathname}${query}${hash}`)
        }
        writeUrl()
        return useNewsStore.subscribe(writeUrl)
    }, [ready])
}
