import type { MetadataRoute } from "next"
import { TOTAL_SURAHS } from "@/components/quran/lib"
import { sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The Quran for search engines: /sitemaps/quran/sitemap.xml (robots.txt lists it). The Quran app's page and its
 * 114 surahs, each at its address in the default language with its addresses in the other languages as alternates.
 * The search and bookmarks pages are left out: they have no content of their own.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    const surahs = Array.from({ length: TOTAL_SURAHS }, (_, i) => sitemapEntry(AppRoutes.quran_surah({ surah: i + 1 })))
    return [{ ...sitemapEntry(AppRoutes.quran), priority: 0.8 }, ...surahs]
}
