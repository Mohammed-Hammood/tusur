import { DEFAULT_POINT_ZOOM, MAX_ZOOM } from "../constants/maps-constants"
import { COORDINATE_DECIMALS } from "../constants/maps-constants"
import type { MapViewT, MarkerT } from "../types/maps-types"

/** A finite number from a URL value, or null (`Number("")` would give 0). */
export const toNumber = (value: string | null) => {
    if (value === null || value.trim() === "") return null
    const result = Number(value)
    return Number.isFinite(result) ? result : null
}

/** Builds a valid view from untrusted values: bad coordinates give null, the zoom is clamped. */
export const toView = (lat: unknown, lng: unknown, z: unknown): MapViewT | null => {
    if (typeof lat !== "number" || typeof lng !== "number") return null
    if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) return null
    const zoom = typeof z === "number" && Number.isFinite(z) ? z : DEFAULT_POINT_ZOOM
    return { lat, lng, z: Math.min(MAX_ZOOM, Math.max(0, zoom)) }
}

/** Reads `?lat=..&lng=..&z=..`. */
export const parseUrlView = (params: URLSearchParams) =>
    toView(toNumber(params.get("lat")), toNumber(params.get("lng")), toNumber(params.get("z")))

/** Reads the marker of `?mlat=..&mlng=..` (a point: its address is looked up again). */
export const parseUrlMarker = (params: URLSearchParams): MarkerT | null => {
    const point = toView(toNumber(params.get("mlat")), toNumber(params.get("mlng")), 0)
    return point && { lat: point.lat, lng: point.lng, place: null }
}

/** Writes the view and the marker (or removes it) into a query string, keeping any other parameters. */
export const viewToQuery = (view: MapViewT, marker: MarkerT | null, current: string) => {
    const params = new URLSearchParams(current)
    params.set("lat", view.lat.toFixed(COORDINATE_DECIMALS))
    params.set("lng", view.lng.toFixed(COORDINATE_DECIMALS))
    params.set("z", view.z.toFixed(2))
    if (marker) {
        params.set("mlat", marker.lat.toFixed(COORDINATE_DECIMALS))
        params.set("mlng", marker.lng.toFixed(COORDINATE_DECIMALS))
    } else {
        params.delete("mlat")
        params.delete("mlng")
    }
    return params.toString()
}
