"use client"
import { useEffect } from "react"
import { filtersToSearch, parseFiltersFromSearch, parsePageFromSearch } from "../lib/filters-url"
import { pickFilters } from "../lib/pick-filters"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"

/**
 * Loads the saved filters (a shared link's filters and page win over them), then keeps the address bar in step, so the
 * current view can always be copied and shared. Runs after mount, so the server and the first render match.
 */
export function useFiltersUrlSync() {
    const ready = useTechnologiesFiltersStore((state) => state.ready)

    useEffect(() => {
        useTechnologiesFiltersStore.getState().load(parseFiltersFromSearch(window.location.search), parsePageFromSearch(window.location.search))
    }, [])

    useEffect(() => {
        // before the saved filters are read, the defaults would wipe the shared link's query
        if (!ready) return
        const writeUrl = () => {
            const state = useTechnologiesFiltersStore.getState()
            const query = filtersToSearch(pickFilters(state), state.page)
            const { pathname, hash } = window.location
            window.history.replaceState(window.history.state, "", `${pathname}${query}${hash}`)
        }
        writeUrl()
        return useTechnologiesFiltersStore.subscribe(writeUrl)
    }, [ready])
}
