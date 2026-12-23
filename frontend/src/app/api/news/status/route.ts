import { NextResponse } from "next/server"
import { fetchAllFeedStatuses } from "@/components/news/lib/fetch-feeds"

/**
 * GET /api/news/status: how every feed of the news app answered (ok, stale or down), for the admin's providers page.
 * The feeds are read through the same cache as the news (at most every 15 minutes), so this costs the publishers nothing more.
 */
export async function GET() {
    const statuses = await fetchAllFeedStatuses()
    return NextResponse.json(statuses, {
        headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    })
}
