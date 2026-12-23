"use client"
import { useEffect } from "react"
import { compareToSearch, parseCompareFromSearch } from "../lib/compare"
import { useCarsCompareStore } from "../store/cars-compare-store"

/**
 * For the comparison page: loads the saved cars (the cars of a shared link win over them), then keeps the address
 * in step, so the comparison can always be copied and shared.
 */
export function useCompareUrlSync() {
    const ready = useCarsCompareStore((state) => state.ready)

    useEffect(() => {
        useCarsCompareStore.getState().load(parseCompareFromSearch(window.location.search))
    }, [])

    useEffect(() => {
        if (!ready) return
        const writeUrl = () => {
            const { pathname, hash } = window.location
            window.history.replaceState(window.history.state, "", `${pathname}${compareToSearch(useCarsCompareStore.getState().ids)}${hash}`)
        }
        writeUrl()
        return useCarsCompareStore.subscribe(writeUrl)
    }, [ready])
}
