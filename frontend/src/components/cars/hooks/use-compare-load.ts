"use client"
import { useEffect } from "react"
import { useCarsCompareStore } from "../store/cars-compare-store"

/** Reads the cars chosen for comparison after mount (so the server and the first render match). Every page with a Compare button calls it. */
export function useCompareLoad() {
    useEffect(() => {
        useCarsCompareStore.getState().load()
    }, [])
}
