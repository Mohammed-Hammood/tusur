import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import { hadithCacheTag } from "@/components/hadith/server/find-hadith"
import { Endpoints } from "@/shared/constants/endpoints"

const BOOK_KEY = /^[a-z0-9_]{1,100}$/
const NUMBER = /^[\w:.-]{1,20}$/

/**
 * POST { book, number } with the admin's `Authorization: Token ...`: the server copy of that hadith's page is
 * dropped, so the next visit renders it with the admin's correction (instead of within the hour).
 * Only admins: the token is checked by asking the API for the hadith's history, which only admins can read.
 */
export async function POST(request: NextRequest) {
    const authorization = request.headers.get("authorization") ?? ""
    const { book, number } = ((await request.json().catch(() => ({}))) ?? {}) as { book?: unknown; number?: unknown }
    if (typeof book !== "string" || typeof number !== "string" || !BOOK_KEY.test(book) || !NUMBER.test(number)) {
        return NextResponse.json({ error: "Bad hadith." }, { status: 400 })
    }
    if (!authorization.startsWith("Token ")) return NextResponse.json({ error: "Not logged in." }, { status: 401 })

    const check = await fetch(Endpoints.hadithHistory(book, number, 1), { headers: { Authorization: authorization }, cache: "no-store" })
        .catch(() => null)
    if (!check?.ok) return NextResponse.json({ error: "Only admins." }, { status: check?.status === 404 ? 404 : 403 })

    revalidateTag(hadithCacheTag(book, number), { expire: 0 })
    return NextResponse.json({ revalidated: true })
}
