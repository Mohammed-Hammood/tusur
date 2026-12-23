"use client"
import { useEffect, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store"
import { useMapsStore } from "../store/maps-store"

/**
 * Reads what the Maps app saved on this device (once per page load: later calls only wait for it).
 * After mount, so the server HTML and the first render match. True once it is read.
 */
export const useMapsData = () => {
    const [ready, setReady] = useState(false)
    useEffect(() => {
        void loadSavedData(useMapsStore).then(() => setReady(true))
    }, [])
    return ready
}
