import type { MetadataRoute } from "next"
import { DEFAULT_CURRENCY_FROM, DEFAULT_CURRENCY_TO, POPULAR_CURRENCIES } from "@/components/currency-converter/constants"
import { appSitemap } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The Currency Converter for search engines: /sitemaps/currency-converter/sitemap.xml (robots.txt lists it). Every
 * pair of the popular currencies (both ways), the default pair first (/currency-converter itself only redirects to
 * it, so it is left out). Any other pair still has its page: it is just not listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    const pairs = POPULAR_CURRENCIES.flatMap((from) => POPULAR_CURRENCIES.filter((to) => to !== from).map((to) => [from, to]))
    const paths = pairs.map(([from, to]) => AppRoutes.currency_converter({ from, to }))
    const first = AppRoutes.currency_converter({ from: DEFAULT_CURRENCY_FROM, to: DEFAULT_CURRENCY_TO })
    return appSitemap(first, ...paths.filter((path) => path !== first))
}
