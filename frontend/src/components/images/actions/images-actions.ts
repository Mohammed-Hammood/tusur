import { request } from "@/shared/api/request"
import { toGalleryImage, type BackendGalleryImageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { ExternalImageTypes } from "@/shared/types"

/** What the form saves: the link of an external image and its details. */
export type SaveImageInput = {
    title: string
    /** The link of the image (a CDN url). */
    cdn: string
    source: string
    description: string
    category: string
    /** Shown in the Images app (otherwise only admins see it there). */
    in_gallery: boolean
    tags: { id: number; title: string }[]
}

/**
 * Adds an image by its link (POST /images), updates the image `imageId` (PATCH /images/<id>), or saves a photo found
 * on Unsplash or Pixabay as a new image (`external`: the server fetches the photo itself, so its link is not sent;
 * a Pixabay photo is downloaded and stored on the site). Admins only.
 */
export const saveImage = async (
    { imageId, image, external }: { imageId: number; image: SaveImageInput; external?: ExternalImageTypes },
    token: string | null,
) => {
    const { cdn, tags, ...rest } = image
    const update = imageId > 0 && !external
    const saved = await request<BackendGalleryImageT>(update ? Endpoints.image(imageId) : Endpoints.imagesCreate, {
        method: update ? "PATCH" : "POST",
        body: {
            ...rest,
            tags: tags.map((tag) => tag.title),
            ...(external ? { external: { provider: external.provider, id: external.id } } : { url: cdn }),
        },
        token,
    })
    return toGalleryImage(saved)
}

