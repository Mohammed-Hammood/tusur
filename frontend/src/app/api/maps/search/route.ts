import { NextResponse, type NextRequest } from "next/server"
import { SEARCH_MAX_CHARS, SEARCH_MIN_CHARS } from "@/components/maps/constants/maps-constants"
import { readLat, readLng } from "@/components/maps/lib/api-params"
import { photonSearchUrl, placesFromPhoton } from "@/components/maps/lib/photon"
import { toMapsLanguage } from "@/components/maps/lib/places"
import { PROVIDER_TIMEOUT_MS, providerHeaders } from "@/components/maps/lib/providers"
import type { SearchResponseT } from "@/components/maps/types/maps-types"

/** A day: the same text near the same place finds the same places. */
const CACHE_SECONDS = 86_400

const fail = (status: number, detail: string) => NextResponse.json({ detail }, { status })

/**
 * GET /api/maps/search?q=..&lat=..&lng=..&lang=..: the search suggestions of the Maps app (Photon).
 * `lat`/`lng` (optional, both or none) bias the results to the map's center.
 */
export async function GET(req: NextRequest) {
    const params = req.nextUrl.searchParams
    const q = (params.get("q") ?? "").trim()
    if (q.length < SEARCH_MIN_CHARS || q.length > SEARCH_MAX_CHARS) {
        return fail(422, `q must be ${SEARCH_MIN_CHARS} to ${SEARCH_MAX_CHARS} characters long.`)
    }
    const lat = readLat(params.get("lat"))
    const lng = readLng(params.get("lng"))
    if (lat === null || lng === null || (lat === undefined) !== (lng === undefined)) {
        return fail(422, "lat (-90..90) and lng (-180..180) must be numbers, given together.")
    }
    const near = lat !== undefined && lng !== undefined ? { lat, lng } : null

    let body: unknown
    try {
        const res = await fetch(photonSearchUrl(q, near, toMapsLanguage(params.get("lang"))), {
            headers: providerHeaders,
            signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
            next: { revalidate: CACHE_SECONDS },
        })
        if (!res.ok) return fail(502, `The search service answered ${res.status}.`)
        body = await res.json()
    } catch {
        return fail(502, "The search service could not be reached.")
    }

    const answer: SearchResponseT = { results: placesFromPhoton(body) }
    return NextResponse.json(answer, {
        headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS}` },
    })
}
