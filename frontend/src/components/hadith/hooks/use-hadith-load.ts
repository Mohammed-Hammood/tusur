"use client"
import { useEffect } from "react"
import { useHadithStore } from "../store"

/** Reads the saved data (it exists only in the browser). */
export function useHadithLoad(): void {
    const load = useHadithStore((state) => state.load)

    useEffect(() => {
        void load()
    }, [load])
}
