import { request } from "@/shared/api/request"
import { toArticle, type BackendArticleT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"

/** What the form saves: `id` 0 adds a new article, otherwise it updates that one. */
export type SaveArticleInput = {
    id: number
    title: string
    summary: string
    /** The markdown of the article; `content_html` is made by the backend and never sent. */
    content: string
    /** The id of the cover image (an image of the new API). */
    image: number | undefined
    category: string
    /** The language the article is written in (its text direction follows it). */
    language: LocaleT
    is_public: boolean
    tags: { id: number; title: string }[]
}

/** Adds (POST /articles) or updates (PATCH /articles/<id>) an article. Admins only. */
export const saveArticle = async ({ id, image, tags, ...article }: SaveArticleInput, token: string | null) => {
    const saved = await request<BackendArticleT>(id ? Endpoints.article(id) : Endpoints.articlesCreate, {
        method: id ? "PATCH" : "POST",
        body: { ...article, cover_id: image ?? null, tags: tags.map((tag) => tag.title) },
        token,
    })
    return { article: toArticle(saved) }
}
