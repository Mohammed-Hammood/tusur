"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"
import { loadSavedData, type PersistApi } from "@/shared/lib/persisted-store"

/**
 * Reads the saved data of persisted stores (`createPersistedStore`) after mount and tells when all of them have it:
 * `false` on the server, during hydration and until the data is read. Gate the UI that shows saved data with it,
 * so the server and the first client render match and the defaults never flash.
 */
export function useSavedData(...stores: PersistApi[]): boolean {
    useEffect(() => {
        for (const store of stores) void loadSavedData(store)
        // the stores are module-level singletons: they never change
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    const subscribe = useCallback((onChange: () => void) => {
        const stops = stores.map((store) => store.persist.onFinishHydration(onChange))
        return () => stops.forEach((stop) => stop())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return useSyncExternalStore(subscribe, () => stores.every((store) => store.persist.hasHydrated()), () => false)
}
