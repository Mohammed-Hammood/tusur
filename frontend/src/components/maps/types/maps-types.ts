export type MapStyleT = "normal" | "light" | "dark"

export type MapViewT = { lat: number; lng: number; z: number }

/** The languages of the site, which are also the languages of the map labels and of the found addresses. */
export type MapsLanguageT = "en" | "ru" | "es" | "ar" | "fa"

/**
 * A place found by the search or by "What's here?", in the mini-app's own shape: the API routes turn every
 * provider's answer into it, so the UI never sees a provider format.
 */
export type PlaceT = {
    id: string
    name: string
    /** The rest of the address (without the name), "" when unknown. */
    address: string
    lat: number
    lng: number
    /** What the place is (city, aerodrome, house...), as the provider names it. */
    kind?: string
    /** The place's extent: west, south, east, north. */
    bbox?: [number, number, number, number]
}

/** The marker on the map: a picked place, or a clicked point (`place: null`) whose address is looked up. */
export type MarkerT = { lat: number; lng: number; place: PlaceT | null }

/** What is written to the device under `wot:maps`. */
export type MapsStorageT = {
    style: MapStyleT
    view: MapViewT | null
    /** The last picked places, newest first (stage 2: missing in data saved before it). */
    recent: PlaceT[]
}

/** GET /api/maps/search */
export type SearchResponseT = { results: PlaceT[] }

/** GET /api/maps/reverse: `place` is null where there is no address (the sea...). */
export type ReverseResponseT = { place: PlaceT | null }

export type PositionT = { lat: number; lng: number; accuracy: number }

export type GeoErrorT = "denied" | "unavailable" | "timeout"
