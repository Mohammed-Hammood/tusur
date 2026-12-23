import type { MetadataRoute } from "next"
import { categorySlug, UNIT_CATEGORIES } from "@/components/unit-converter/constants"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The Unit Converter for search engines: /sitemaps/unit-converter/sitemap.xml (robots.txt lists it). Its page of
 * each category (/unit-converter itself only redirects to the default one, so it is left out).
 */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(...UNIT_CATEGORIES.map((category) => AppRoutes.unit_converter_category({ category: categorySlug(category) })))
}
