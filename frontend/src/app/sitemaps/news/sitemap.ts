import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The News app for search engines: /sitemaps/news/sitemap.xml (robots.txt lists it).
 * Only the page itself: the articles belong to their publishers and open on their sites.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.news)
}
