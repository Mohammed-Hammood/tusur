import type { MapsLanguageT, PlaceT } from "../types/maps-types"
import { isBbox, joinAddress } from "./places"

/**
 * Nominatim (https://nominatim.openstreetmap.org), used only for "What's here?" (reverse geocoding).
 * Its policy: at most one request per second, a real User-Agent, results cached, never search-as-you-type.
 * Only the API route uses this file.
 */
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"
/** The policy's limit, for the API route's queue. */
export const NOMINATIM_INTERVAL_MS = 1_000

export const nominatimReverseUrl = (lat: number, lng: number, language: MapsLanguageT) =>
    `${NOMINATIM_URL}?${new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lng), "accept-language": language })}`

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "")
const number = (value: unknown) => (typeof value === "string" || typeof value === "number" ? Number(value) : NaN)

/** Nominatim's answer as a place; null where there is nothing (the sea: `{"error": "Unable to geocode"}`). */
export const placeFromNominatim = (body: unknown): PlaceT | null => {
    if (!body || typeof body !== "object" || "error" in body) return null
    const data = body as Record<string, unknown>
    const address = (data.address && typeof data.address === "object" ? data.address : {}) as Record<string, unknown>
    const lat = number(data.lat)
    const lng = number(data.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null

    const parts = text(data.display_name).split(",").map((part) => part.trim()).filter(Boolean)
    const street = [text(address.road), text(address.house_number)].filter(Boolean).join(" ")
    // The name is often empty (a building, a road): the street or the first part of the address stands in.
    const name = text(data.name) || street || parts[0] || ""
    if (!name) return null

    // boundingbox: [south, north, west, east] as strings
    const box = Array.isArray(data.boundingbox) ? data.boundingbox.map(number) : []
    const bbox = box.length === 4 ? [box[2], box[0], box[3], box[1]] : null
    return {
        id: `${text(data.osm_type).charAt(0).toUpperCase() || "N"}${String(data.osm_id ?? data.place_id ?? `${lat},${lng}`)}`,
        name,
        address: joinAddress(parts, name),
        lat,
        lng,
        ...(text(data.type) ? { kind: text(data.type) } : {}),
        ...(isBbox(bbox) ? { bbox } : {}),
    }
}
