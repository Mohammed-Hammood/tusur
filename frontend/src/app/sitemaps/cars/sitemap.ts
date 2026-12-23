import type { MetadataRoute } from "next"
import { CAR_COMPANY_IDS } from "@/components/cars/constants"
import { CARS } from "@/components/cars/lib/cars-data"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The Cars catalog for search engines: /sitemaps/cars/sitemap.xml (robots.txt lists it).
 * The catalog, then the page of each company and each car.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    return appSitemap(
        AppRoutes.cars,
        ...CAR_COMPANY_IDS.map((id) => AppRoutes.car_company(id)),
        ...CARS.map(({ id }) => AppRoutes.car(id)),
    )
}
