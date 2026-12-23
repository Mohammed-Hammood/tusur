import { request, type QueryCtx } from "@/shared/api/request"
import {
    toGalleryImage,
    toExternalImage,
    type BackendGalleryImageT,
    type BackendPageT,
    type BackendExternalImageT,
} from "@/shared/api/backend"
import type { ImageTypes } from "@/shared/types";

export type ImagesResponse = { images: ImageTypes[]; images_count: number }

/**
 * The images of the Images app (new API). `queryKey[1]`: the token, if any (admins also get the images that are not in the
 * gallery). Also used by the server prefetch in images/layout.tsx (no token there).
 */
export const fetchImages = async ({ queryKey, signal }: QueryCtx): Promise<ImagesResponse> => {
    const page = await request<BackendPageT<BackendGalleryImageT | BackendExternalImageT>>(queryKey[0], { signal, token: queryKey[1] || null })
    const images = page.items.map((item, index) =>
        "provider" in item ? toExternalImage(item, index) : toGalleryImage(item as BackendGalleryImageT))
    return { images, images_count: page.count }
}
