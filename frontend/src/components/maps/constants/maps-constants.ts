import type { MapsLanguageT, MapStyleT, MapViewT } from "../types/maps-types"

export const MAP_STYLE_URLS: Record<MapStyleT, string> = {
    normal: "https://tiles.openfreemap.org/styles/liberty",
    light: "https://tiles.openfreemap.org/styles/positron",
    dark: "https://tiles.openfreemap.org/styles/dark",
}
export const MAP_STYLES: MapStyleT[] = ["normal", "light", "dark"]
/** The whole world. */
export const DEFAULT_VIEW: MapViewT = { lat: 20, lng: 20, z: 1.5 }
/** Used for a link that has coordinates but no zoom. */
export const DEFAULT_POINT_ZOOM = 14
export const MAX_ZOOM = 20
export const MY_LOCATION_MAX_ZOOM = 16
export const URL_DEBOUNCE_MS = 500
export const GEOLOCATION_TIMEOUT_MS = 10_000
export const RTL_PLUGIN_URL = "https://cdn.jsdelivr.net/npm/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js"
export const RTL_LANGUAGES = ["ar", "fa"]
/** MapLibre paints this itself, so it can't be a Tailwind token. */
export const ACCURACY_COLOR = "#3b82f6"
export const ACCURACY_SOURCE = "maps-accuracy"
/** The marker of a picked place or clicked point (MapLibre paints it). */
export const MARKER_COLOR = "#ef4444"

/** The mini-app's own API routes (src/app/api/maps): they call the providers, the browser never does. */
export const MAPS_API = { search: "/api/maps/search", reverse: "/api/maps/reverse" } as const
export const MAPS_LANGUAGES: readonly MapsLanguageT[] = ["en", "ru", "es", "ar", "fa"]

export const SEARCH_MIN_CHARS = 2
export const SEARCH_MAX_CHARS = 200
export const SEARCH_LIMIT = 8
export const SEARCH_DEBOUNCE_MS = 300
/** Below this zoom the map shows a whole region: biasing the search to its center would only mislead it. */
export const SEARCH_BIAS_MIN_ZOOM = 5

export const RECENT_LIMIT = 10
/** Zoom for a picked place without an extent (an address, a shop). */
export const PLACE_ZOOM = 16
/** A picked place with an extent is fitted, but never closer than this. */
export const PLACE_MAX_FIT_ZOOM = 17
/** Touch: holding a finger this long on the map asks "What's here?". */
export const LONG_PRESS_MS = 500
/** Coordinates are rounded to this many decimals (about 1 m) in the URL, the lookups and the copied text. */
export const COORDINATE_DECIMALS = 5
