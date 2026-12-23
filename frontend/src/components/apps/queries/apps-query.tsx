"use client"
import { useMemo } from "react"
import { Apps } from "@/shared/constants";
import { useAppsFiltersStore } from "../store";
import { useAuth } from "@/components/shared/hooks"
import { useAppsTranslation } from "../hooks/use-apps-translation"


export const AppsQuery = () => {
    // The filters live in the store (not in component state), so they are kept when the user
    // opens an app and comes back to the list. Selectors: re-render only when these change.
    const filters = useAppsFiltersStore(state => state.filters)
    const setFilters = useAppsFiltersStore(state => state.setFilters)
    const resetFilters = useAppsFiltersStore(state => state.resetFilters)
    const { isAdmin } = useAuth()
    const { appTitle, appDescription } = useAppsTranslation()

    const { apps, appsCount, page } = useMemo(() => {
        const { order, category, query, limit } = filters

        const queryset = Apps
            .filter(item =>
                (item.category.includes(category) || category === 'all') &&
                (isAdmin || item.is_public)
            )
            .filter((item) => {
                const q = query.trim().toLowerCase()
                return !q ||
                    appTitle(item).toLowerCase().includes(q) ||
                    appDescription(item).toLowerCase().includes(q) ||
                    item.title.toLowerCase().includes(q) ||
                    item.tags.some(tag => tag.toLowerCase().includes(q))
            })

            // the order of the list in apps-list.ts ("id": as listed, "-id": reversed); the ids are stable keys, not the order
            .sort((a, b) => (Apps.indexOf(a) - Apps.indexOf(b)) * (order === 'id' ? 1 : -1))

        // The stored page can be past the end of the list (for example the user logged out and
        // sees fewer apps). Show the last page instead of an empty one. The stored value is left
        // as it is, so it is valid again when the list grows back (isAdmin finishes loading).
        const lastPage = Math.max(1, Math.ceil(queryset.length / limit))
        const page = Math.min(Math.max(1, filters.page), lastPage)
        const min = (page - 1) * limit

        return { apps: queryset.slice(min, min + limit), appsCount: queryset.length, page }

    }, [filters, isAdmin, appTitle, appDescription])

    const shownFilters = useMemo(
        () => (page === filters.page ? filters : { ...filters, page }),
        [filters, page]
    )

    return {
        apps,
        appsCount,
        filters: shownFilters,
        setFilters,
        resetFilters,
    }
}
