import { COORDINATE_DECIMALS, MAPS_LANGUAGES } from "../constants/maps-constants"
import type { MapsLanguageT, PlaceT } from "../types/maps-types"

/** The site language ("ar", "en-US"...) as one of the map's languages; English when unknown. */
export const toMapsLanguage = (language: string | null | undefined): MapsLanguageT => {
    const short = (language ?? "").split("-")[0]
    return MAPS_LANGUAGES.find((item) => item === short) ?? "en"
}

/** Rounds a coordinate, so nearby clicks share a cached address and the URL stays short. */
export const roundCoordinate = (value: number, decimals = COORDINATE_DECIMALS) => {
    const factor = 10 ** decimals
    return Math.round(value * factor) / factor
}

/** "56.48875, 84.95234": the order every map app accepts when it is pasted. */
export const formatCoordinates = (lat: number, lng: number) =>
    `${lat.toFixed(COORDINATE_DECIMALS)}, ${lng.toFixed(COORDINATE_DECIMALS)}`

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)

/** A valid extent: four numbers, west <= east and south <= north, inside the world. */
export const isBbox = (value: unknown): value is [number, number, number, number] => {
    if (!Array.isArray(value) || value.length !== 4 || !value.every(isNumber)) return false
    const [west, south, east, north] = value
    return west <= east && south <= north && Math.abs(south) <= 90 && Math.abs(north) <= 90
        && Math.abs(west) <= 180 && Math.abs(east) <= 180
}

/** Checks a place read back from the device (it can be anything). */
export const isPlace = (value: unknown): value is PlaceT => {
    if (!value || typeof value !== "object") return false
    const place = value as Partial<Record<keyof PlaceT, unknown>>
    return typeof place.id === "string" && place.id !== ""
        && typeof place.name === "string" && place.name !== ""
        && typeof place.address === "string"
        && isNumber(place.lat) && Math.abs(place.lat) <= 90
        && isNumber(place.lng) && Math.abs(place.lng) <= 180
        && (place.kind === undefined || typeof place.kind === "string")
        && (place.bbox === undefined || isBbox(place.bbox))
}

/** Joins the non-empty, not repeated parts of an address ("" when nothing is left). */
export const joinAddress = (parts: unknown[], skip: string) => {
    const seen = new Set([skip.trim().toLowerCase()])
    const out: string[] = []
    for (const part of parts) {
        const text = typeof part === "string" ? part.trim() : ""
        if (!text || seen.has(text.toLowerCase())) continue
        seen.add(text.toLowerCase())
        out.push(text)
    }
    return out.join(", ")
}
