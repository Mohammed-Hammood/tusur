"use client"
import { useSyncExternalStore } from "react"

/** Whether a CSS media query matches (false on the server and until the browser answers). */
export function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (onChange) => {
            const media = window.matchMedia(query)
            media.addEventListener("change", onChange)
            return () => media.removeEventListener("change", onChange)
        },
        () => window.matchMedia(query).matches,
        () => false,
    )
}
