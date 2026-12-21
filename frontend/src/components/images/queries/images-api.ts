import { request, type QueryCtx } from "@/shared/api/request"
import { toGalleryImage, type BackendGalleryImageT, type BackendPageT } from "@/shared/api/backend"
import type { ImageTypes } from "@/shared/types";

export type ImagesResponse = { images: ImageTypes[]; images_count: number }

/**
 * The images of the Images app (new API). `queryKey[1]`: the token, if any (users also get their own images that are
 * not in the gallery, admins every image). Also used by the server prefetch in images/layout.tsx (no token there).
 */
export const fetchImages = async ({ queryKey, signal }: QueryCtx): Promise<ImagesResponse> => {
    const page = await request<BackendPageT<BackendGalleryImageT>>(queryKey[0], { signal, token: queryKey[1] || null })
    return { images: page.items.map(toGalleryImage), images_count: page.count }
}
