"use client"
import { useCallback, useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { URL_DEBOUNCE_MS } from "../constants/maps-constants"
import { parseUrlMarker, parseUrlView, viewToQuery } from "../lib/url-view"
import type { MapViewT, MarkerT } from "../types/maps-types"

/** Keeps the view and the marker in the URL: reads the ones the page was opened with and writes the later changes. */
export const useUrlView = () => {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const timer = useRef<number | undefined>(undefined)
    // Read through a ref: our own URL updates must not recreate the map.
    const paramsRef = useRef(searchParams)
    useEffect(() => {
        paramsRef.current = searchParams
    }, [searchParams])
    useEffect(() => () => window.clearTimeout(timer.current), [])

    const readUrlView = useCallback(() => parseUrlView(new URLSearchParams(paramsRef.current.toString())), [])
    const readUrlMarker = useCallback(() => parseUrlMarker(new URLSearchParams(paramsRef.current.toString())), [])

    /** Debounced `replace`, so dragging the map doesn't flood the history. The last call wins. */
    const writeUrlView = useCallback((view: MapViewT, marker: MarkerT | null) => {
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => {
            router.replace(`${pathname}?${viewToQuery(view, marker, window.location.search)}`, { scroll: false })
        }, URL_DEBOUNCE_MS)
    }, [router, pathname])

    return { readUrlView, readUrlMarker, writeUrlView }
}
