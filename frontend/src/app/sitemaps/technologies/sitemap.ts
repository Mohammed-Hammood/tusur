import type { MetadataRoute } from "next"
import { TECHNOLOGY_CATEGORIES } from "@/components/technologies/constants"
import { FIELD_IDS } from "@/components/technologies/lib/fields"
import { MAPPED_FIELD_IDS } from "@/components/technologies/lib/learning-maps"
import { TECHNOLOGIES } from "@/components/technologies/lib/technologies-data"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The Technologies catalogue for search engines: /sitemaps/technologies/sitemap.xml (robots.txt lists it).
 * The catalogue, then the page of each field, the learning maps, each category and each technology.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(
        AppRoutes.technologies,
        ...FIELD_IDS.map((id) => AppRoutes.technologies_field(id)),
        ...MAPPED_FIELD_IDS.map((id) => AppRoutes.technologies_field_map(id)),
        ...TECHNOLOGY_CATEGORIES.map((id) => AppRoutes.technologies_category(id)),
        ...TECHNOLOGIES.map(({ id }) => AppRoutes.technology(id)),
    )
}
