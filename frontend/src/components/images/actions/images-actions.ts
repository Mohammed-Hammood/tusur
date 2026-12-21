import { request } from "@/shared/api/request"
import { toGalleryImage, type BackendGalleryImageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"

/** What the form saves: the link of an image (or a file) and its details. */
export type SaveImageInput = {
    title: string
    /** The link of the image (a CDN url). */
    cdn: string
    source: string
    description: string
    category: string
    /** Shown to everybody in the Images app (otherwise only to its owner and the admins). */
    in_gallery: boolean
    tags: { id: number; title: string }[]
    /** A new image uploaded from the device (then `cdn` is not used). */
    file?: File | null
}

/**
 * Adds an image by its link (POST /images), uploads a file (`image.file`, POST /images/upload), or updates the image
 * `imageId` (PATCH /images/<id>). Any logged in user adds images; owners (and admins) change them.
 */
export const saveImage = async (
    { imageId, image }: { imageId: number; image: SaveImageInput },
    token: string | null,
) => {
    const { cdn, tags, file, ...rest } = image
    if (file && !imageId) {
        // multipart: the file and its details (a list is sent as repeated `tags` fields)
        const form = new FormData()
        form.append("file", file)
        form.append("title", rest.title)
        form.append("description", rest.description)
        form.append("source", rest.source)
        form.append("category", rest.category)
        form.append("in_gallery", String(rest.in_gallery))
        tags.forEach((tag) => form.append("tags", tag.title))
        return toGalleryImage(await request<BackendGalleryImageT>(Endpoints.imagesUpload, { method: "POST", body: form, token }))
    }
    const update = imageId > 0
    const saved = await request<BackendGalleryImageT>(update ? Endpoints.image(imageId) : Endpoints.imagesCreate, {
        method: update ? "PATCH" : "POST",
        body: {
            ...rest,
            tags: tags.map((tag) => tag.title),
            url: cdn,
        },
        token,
    })
    return toGalleryImage(saved)
}

