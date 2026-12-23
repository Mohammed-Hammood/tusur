import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/** The Prayer Times app for search engines: /sitemaps/prayer-times/sitemap.xml (robots.txt lists it). */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.prayer_times)
}
