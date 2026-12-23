"use client"
import { useEffect } from "react"
import { useCalendarStore, useCalendarViewStore } from "../store"

/** Reads the saved data, then today's date of the visitor (both exist only in the browser). */
export function useCalendarLoad(): void {
    const load = useCalendarStore((state) => state.load)
    const init = useCalendarViewStore((state) => state.init)

    useEffect(() => {
        void load().then(init)
    }, [load, init])
}
