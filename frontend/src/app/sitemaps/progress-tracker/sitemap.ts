import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/** The Progress Tracker's page (each tracker is private; shared ones are only for those given the link) for search engines: /sitemaps/progress-tracker/sitemap.xml (robots.txt lists it). */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.progressTracker)
}
