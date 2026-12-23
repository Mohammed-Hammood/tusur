"use client"
import { createPersistedStore } from "@/shared/lib/persisted-store"
import { MAP_STYLES, RECENT_LIMIT } from "../constants/maps-constants"
import { isPlace } from "../lib/places"
import { toView } from "../lib/url-view"
import type { MapStyleT, MapsStorageT, MapViewT, MarkerT, PlaceT } from "../types/maps-types"

type MapsStore = MapsStorageT & {
    /** Not saved: the marker on the map (a picked place or a clicked point). */
    marker: MarkerT | null
    /** Not saved: goes up by one each time the map must move to the marker. */
    focus: number
    setStyle: (style: MapStyleT) => void
    setView: (view: MapViewT) => void
    /** Shows the marker; `move` also brings the map to it (a picked place), a clicked point stays where it is. */
    showMarker: (marker: MarkerT | null, move?: boolean) => void
    /** Puts a picked place first in the recent places (once). */
    addRecent: (place: PlaceT) => void
    removeRecent: (id: string) => void
    clearRecent: () => void
}

/** Turns any value read back from the device into valid saved data (data saved before stage 2 has no `recent`). */
const repair = (saved: unknown): MapsStorageT => {
    const data = (saved ?? {}) as { style?: unknown; view?: { lat?: unknown; lng?: unknown; z?: unknown } | null; recent?: unknown }
    const recent = (Array.isArray(data.recent) ? data.recent : []).filter(isPlace)
    return {
        style: MAP_STYLES.find((style) => style === data.style) ?? "normal",
        view: toView(data.view?.lat, data.view?.lng, data.view?.z),
        recent: recent.filter((place, index) => recent.findIndex((other) => other.id === place.id) === index).slice(0, RECENT_LIMIT),
    }
}

/** Map style, last view and recent places, saved as `wot:maps`; the marker lives only in this page (and its URL). */
export const useMapsStore = createPersistedStore<MapsStore, MapsStorageT>(
    (set, get) => ({
        style: "normal",
        view: null,
        recent: [],
        marker: null,
        focus: 0,
        setStyle: (style) => set({ style }),
        setView: (view) => set({ view }),
        showMarker: (marker, move = false) => set((state) => ({ marker, focus: move && marker ? state.focus + 1 : state.focus })),
        addRecent: (place) => set({ recent: [place, ...get().recent.filter((item) => item.id !== place.id)].slice(0, RECENT_LIMIT) }),
        removeRecent: (id) => set({ recent: get().recent.filter((item) => item.id !== id) }),
        clearRecent: () => set({ recent: [] }),
    }),
    {
        name: "maps",
        version: 1,
        save: ({ style, view, recent }) => ({ style, view, recent }),
        repair,
    },
)
