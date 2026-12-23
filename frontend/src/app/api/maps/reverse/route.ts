import { NextResponse, type NextRequest } from "next/server"
import { readLat, readLng } from "@/components/maps/lib/api-params"
import { NOMINATIM_INTERVAL_MS, nominatimReverseUrl, placeFromNominatim } from "@/components/maps/lib/nominatim"
import { roundCoordinate, toMapsLanguage } from "@/components/maps/lib/places"
import { PROVIDER_TIMEOUT_MS, providerHeaders } from "@/components/maps/lib/providers"
import type { PlaceT, ReverseResponseT } from "@/components/maps/types/maps-types"

/** A week: addresses rarely change. */
const CACHE_SECONDS = 7 * 86_400
/** Kept in this server's memory, so a repeated point never waits for a Nominatim slot. */
const MEMORY_LIMIT = 2_000
/** Waiting longer than this for a slot answers 503 instead (the visitor can click again). */
const MAX_WAIT_MS = 10_000

const memory = new Map<string, { place: PlaceT | null; expires: number }>()
/** When this server may call Nominatim next (its policy: at most one request per second). */
let nextSlot = 0

const fail = (status: number, detail: string, headers?: HeadersInit) => NextResponse.json({ detail }, { status, headers })

const answer = (place: PlaceT | null) => {
    const body: ReverseResponseT = { place }
    return NextResponse.json(body, {
        headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS}` },
    })
}

/** Reserves the next free one-second slot and waits for it; false when the queue is too long. */
const waitForSlot = async () => {
    const now = Date.now()
    const slot = Math.max(now, nextSlot)
    if (slot - now > MAX_WAIT_MS) return false
    nextSlot = slot + NOMINATIM_INTERVAL_MS
    if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now))
    return true
}

const remember = (key: string, place: PlaceT | null) => {
    memory.delete(key)
    memory.set(key, { place, expires: Date.now() + CACHE_SECONDS * 1000 })
    // a Map keeps insertion order: the first key is the least recently used one
    if (memory.size > MEMORY_LIMIT) memory.delete(memory.keys().next().value as string)
}

/** GET /api/maps/reverse?lat=..&lng=..&lang=..: the address at a point, for "What's here?" (Nominatim). */
export async function GET(req: NextRequest) {
    const params = req.nextUrl.searchParams
    const rawLat = readLat(params.get("lat"))
    const rawLng = readLng(params.get("lng"))
    if (rawLat == null || rawLng == null) return fail(422, "lat (-90..90) and lng (-180..180) are required numbers.")
    // rounded (about 1 m), so nearby clicks share the cache
    const lat = roundCoordinate(rawLat)
    const lng = roundCoordinate(rawLng)
    const language = toMapsLanguage(params.get("lang"))

    const key = `${language}:${lat},${lng}`
    const known = memory.get(key)
    if (known && known.expires > Date.now()) {
        remember(key, known.place)
        return answer(known.place)
    }

    if (!(await waitForSlot())) return fail(503, "Too many address lookups right now. Try again.", { "Retry-After": "5" })

    let body: unknown
    try {
        const res = await fetch(nominatimReverseUrl(lat, lng, language), {
            headers: providerHeaders,
            signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
            next: { revalidate: CACHE_SECONDS },
        })
        if (!res.ok) return fail(502, `The address service answered ${res.status}.`)
        body = await res.json()
    } catch {
        return fail(502, "The address service could not be reached.")
    }

    const place = placeFromNominatim(body)
    remember(key, place)
    return answer(place)
}
