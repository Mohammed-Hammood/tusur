// Requests of the random quote. They live with the shared component, so shared code does not import a mini-app.
import { request, type QueryCtx } from "@/shared/api/request"
import { toQuote, type BackendQuoteT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { QuoteTypes } from "@/shared/types"

/** A random quote. `queryKey[1]`: the token, if any (then `liked` is the logged in user's). 404 when there is none. */
export const fetchRandomQuote = async ({ queryKey, signal }: QueryCtx): Promise<QuoteTypes> =>
    toQuote(await request<BackendQuoteT>(queryKey[0], { signal, token: queryKey[1] || null }))

/** Likes (`like: true`) or unlikes a quote. Logged in users only. */
export const setQuoteLike = ({ quoteId, like }: { quoteId: number; like: boolean }, token: string | null) =>
    request<{ liked: boolean; likes_count: number }>(Endpoints.quoteLike(quoteId), { method: like ? "POST" : "DELETE", token })
