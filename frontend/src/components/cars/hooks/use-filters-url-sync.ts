"use client"
import { useEffect } from "react"
import { filtersToSearch, parseFiltersFromSearch, parsePageFromSearch } from "../lib/filters-url"
import { pickFilters } from "../lib/pick-filters"
import { useCarsFiltersStore } from "../store/cars-filters-store"

/**
 * Loads the saved filters (a shared link's filters win over them), then keeps the address bar in step, so the
 * current view can always be copied and shared. Runs after mount, so the server and the first render match.
 */
export function useFiltersUrlSync() {
    const ready = useCarsFiltersStore((state) => state.ready)

    useEffect(() => {
        useCarsFiltersStore.getState().load(parseFiltersFromSearch(window.location.search), parsePageFromSearch(window.location.search))
    }, [])

    useEffect(() => {
        // before the saved filters are read, the defaults would wipe the shared link's query
        if (!ready) return
        const writeUrl = () => {
            const query = filtersToSearch(pickFilters(useCarsFiltersStore.getState()), useCarsFiltersStore.getState().page)
            const { pathname, hash } = window.location
            window.history.replaceState(window.history.state, "", `${pathname}${query}${hash}`)
        }
        writeUrl()
        return useCarsFiltersStore.subscribe(writeUrl)
    }, [ready])
}
