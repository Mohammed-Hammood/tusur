import type { MetadataRoute } from "next"
import { request } from "@/shared/api/request"
import type { BackendGalleryImageT, BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants/endpoints"
import { sitemapEntry } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

/**
 * The gallery for search engines: /sitemaps/images/sitemap.xml (robots.txt lists it). The Images app has one page
 * (no page per image), so this is an image sitemap: the /images page with the addresses of its gallery images,
 * the newest first, for Google Images.
 */
/** Read again once a day. */
export const revalidate = 86_400

/** The most the API gives in one page. */
const PAGE_SIZE = 100
/** The most images Google reads for one page of a sitemap. */
const MAX_IMAGES = 1_000

/** Next writes image addresses into the XML as they are: their "&" (Unsplash's query strings) must be escaped. */
const xmlEscape = (value: string): string =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")

/** The gallery's images (the API's default; no token is sent, so only the images in the gallery). */
async function galleryImages(): Promise<string[]> {
    const images: string[] = []
    for (let page = 1; images.length < MAX_IMAGES; page++) {
        const url = Endpoints.images({ page, limit: PAGE_SIZE, order: "newest", category: "all", query: "" })
        const { items, count } = await request<BackendPageT<BackendGalleryImageT>>(url, { next: { revalidate } })
        images.push(...items.filter((image) => image.in_gallery && image.src).map((image) => image.src))
        if (!items.length || page * PAGE_SIZE >= count) break
    }
    return [...new Set(images)].slice(0, MAX_IMAGES).map(xmlEscape)
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const page: MetadataRoute.Sitemap[number] = { ...sitemapEntry(AppRoutes.images), changeFrequency: "weekly", priority: 0.8 }
    try {
        const images = await galleryImages()
        return [images.length ? { ...page, images } : page]
    } catch {
        // the API cannot be reached (a build without it): the page only, filled when the API answers
        return [page]
    }
}
