import { NextResponse, type NextRequest } from "next/server"
import { fetchNewsByLanguage } from "@/components/news/lib/fetch-feeds"
import i18nConfig from "@/shared/i18n/i18n-config"

const isLocale = (value: string | null): value is LocaleT => i18nConfig.locales.includes(value as LocaleT)

/** GET /api/news?lang=en|ar|fa|es|ru: the technology news of one language, read from free RSS/Atom feeds, in one shape. */
export async function GET(req: NextRequest) {
    const language = req.nextUrl.searchParams.get("lang")
    if (!isLocale(language)) {
        return NextResponse.json({ error: "unsupported_language" }, { status: 400 })
    }

    const news = await fetchNewsByLanguage(language)
    if (news.articles.length === 0) {
        return NextResponse.json({ error: "no_sources_available", sources: news.sources }, { status: 502 })
    }

    return NextResponse.json(news, {
        headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    })
}
