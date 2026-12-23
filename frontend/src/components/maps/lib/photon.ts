import { SEARCH_LIMIT } from "../constants/maps-constants"
import type { MapsLanguageT, PlaceT } from "../types/maps-types"
import { isBbox, joinAddress } from "./places"

/**
 * Photon (https://photon.komoot.io): a search made for suggestions while typing, built on OpenStreetMap.
 * Only the API route uses this file.
 */
const PHOTON_URL = "https://photon.komoot.io/api/"
/** Photon's `lang` knows only these; for the others it answers in the local language (omitting `lang`). */
const PHOTON_LANGUAGES: readonly MapsLanguageT[] = ["en"]

/** The Photon request for `q`, biased to `near` when it is given. */
export const photonSearchUrl = (q: string, near: { lat: number; lng: number } | null, language: MapsLanguageT) => {
    const params = new URLSearchParams({ q, limit: String(SEARCH_LIMIT) })
    if (near) {
        params.set("lat", String(near.lat))
        params.set("lon", String(near.lng))
    }
    if (PHOTON_LANGUAGES.includes(language)) params.set("lang", language)
    return `${PHOTON_URL}?${params}`
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "")

/**
 * Photon's GeoJSON answer as places: features without a point or a name are skipped, and so are duplicates:
 * the same OpenStreetMap object, or one that reads the same (a city and its boundary, two parts of one road).
 */
export const placesFromPhoton = (body: unknown): PlaceT[] => {
    const features = (body as { features?: unknown } | null)?.features
    if (!Array.isArray(features)) return []
    const places = new Map<string, PlaceT>()
    const labels = new Set<string>()
    for (const feature of features) {
        const props = ((feature as { properties?: unknown })?.properties ?? {}) as Record<string, unknown>
        const coordinates = (feature as { geometry?: { coordinates?: unknown } })?.geometry?.coordinates
        if (!Array.isArray(coordinates)) continue
        const [lng, lat] = coordinates
        if (typeof lat !== "number" || typeof lng !== "number" || Math.abs(lat) > 90 || Math.abs(lng) > 180) continue

        const street = [text(props.street), text(props.housenumber)].filter(Boolean).join(" ")
        const city = text(props.city) || text(props.town) || text(props.village) || text(props.district)
        const name = text(props.name) || street || city || text(props.state) || text(props.country)
        if (!name) continue

        const id = `${text(props.osm_type) || "X"}${String(props.osm_id ?? `${lat},${lng}`)}`
        const address = joinAddress([street, city, text(props.county), text(props.state), text(props.country)], name)
        const label = `${name}\n${address}`.toLowerCase()
        if (places.has(id) || labels.has(label)) continue
        labels.add(label)
        // Photon's extent is [west, north, east, south]
        const extent = props.extent
        const bbox = Array.isArray(extent) && extent.length === 4 ? [extent[0], extent[3], extent[2], extent[1]] : null
        places.set(id, {
            id,
            name,
            address,
            lat,
            lng,
            ...(text(props.osm_value) ? { kind: text(props.osm_value) } : {}),
            ...(isBbox(bbox) ? { bbox } : {}),
        })
    }
    return [...places.values()].slice(0, SEARCH_LIMIT)
}
