import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/** The ZIP Password Recovery app for search engines: /sitemaps/zip-recover/sitemap.xml (robots.txt lists it). */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.zipRecover)
}
