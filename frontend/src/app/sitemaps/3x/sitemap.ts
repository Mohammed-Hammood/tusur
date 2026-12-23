import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/** The 3X game for search engines: /sitemaps/3x/sitemap.xml (robots.txt lists it). */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.game3x)
}
