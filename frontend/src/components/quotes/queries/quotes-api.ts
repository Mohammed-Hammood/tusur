import { request, type QueryCtx } from "@/shared/api/request"
import { toQuote, type BackendPageT, type BackendQuoteT } from "@/shared/api/backend"
import type { QuoteTypes } from "@/shared/types";

export type QuotesResponse = { quotes: QuoteTypes[]; quotes_count: number }

/**
 * The quotes of the new API. `queryKey[1]`: the token, if any (then `liked` is the logged in user's and
 * admins also get the private quotes).
 */
export const fetchQuotes = async ({ queryKey, signal }: QueryCtx): Promise<QuotesResponse> => {
    const page = await request<BackendPageT<BackendQuoteT>>(queryKey[0], { signal, token: queryKey[1] || null })
    return { quotes: page.items.map(toQuote), quotes_count: page.count }
}
