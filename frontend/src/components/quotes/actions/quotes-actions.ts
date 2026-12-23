import { request } from "@/shared/api/request"
import { toProfile, toQuote, type BackendMyProfileT, type BackendQuoteT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { QuoteTranslationT, QuoteTypes } from "@/shared/types"

/** What the form saves: `id` 0 adds a new quote, otherwise it updates that one. */
export type SaveQuoteInput = {
    id: number
    /** The author's name: a new name creates the author (backend/authors). */
    author: string
    quote: string
    description: string
    /** The id of the image (an image of the new API). */
    image: number | null
    category: string
    /** A language code ("en", "ar"...). */
    language: string
    /** Replace all the translations of the quote (each in another language than `language`). */
    translations: { language: string; text: string; description: string }[]
    is_public: boolean
    tags: { id: number; title: string }[]
}

/** Adds (POST /quotes) or updates (PATCH /quotes/<id>) a quote. Admins only; 409 when the text already exists. */
export const saveQuote = async ({ id, quote, image, tags, ...rest }: SaveQuoteInput, token: string | null) => {
    const saved = await request<BackendQuoteT>(id ? Endpoints.quote(id) : Endpoints.quotesCreate, {
        method: id ? "PATCH" : "POST",
        body: { ...rest, text: quote, image_id: image, tags: tags.map((tag) => tag.title) },
        token,
    })
    return toQuote(saved)
}

/**
 * Adds (or replaces) the quote's translation in `translation.language`, keeping its other translations
 * (PATCH /quotes/<id> replaces the whole list). Admins only; 409 when that text is already a quote in that language.
 */
export const saveQuoteTranslation = async (quote: QuoteTypes, translation: QuoteTranslationT, token: string | null) => {
    const others = (quote.translations ?? []).filter((item) => item.language !== translation.language)
    const saved = await request<BackendQuoteT>(Endpoints.quote(quote.id), {
        method: "PATCH",
        body: { translations: [...others, translation] },
        token,
    })
    return toQuote(saved)
}

/** Pins the quote on the profile of the logged in user (`null`: unpins). Answers the new profile. */
export const saveProfileQuote = async (quoteId: number | null, token: string | null) => {
    const me = await request<BackendMyProfileT>(Endpoints.myProfile, {
        method: "PATCH",
        body: { quote_id: quoteId, show_quote: true },
        token,
    })
    return { profile: toProfile(me), emailVerified: me.is_email_verified }
}
