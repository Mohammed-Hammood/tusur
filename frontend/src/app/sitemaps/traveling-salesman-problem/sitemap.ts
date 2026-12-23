import type { MetadataRoute } from "next"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/** The Traveling Salesman Problem app for search engines: /sitemaps/traveling-salesman-problem/sitemap.xml (robots.txt lists it). */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(AppRoutes.travelingSalesmanProblem)
}
