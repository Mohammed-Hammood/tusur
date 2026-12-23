import { toNumber } from "./url-view"

/**
 * Reading the query parameters of the mini-app's API routes. A missing value is `undefined`,
 * a present but invalid one `null` (the route answers 422).
 */
export const readLat = (value: string | null) => {
    if (value === null) return undefined
    const lat = toNumber(value)
    return lat !== null && Math.abs(lat) <= 90 ? lat : null
}

export const readLng = (value: string | null) => {
    if (value === null) return undefined
    const lng = toNumber(value)
    return lng !== null && Math.abs(lng) <= 180 ? lng : null
}
