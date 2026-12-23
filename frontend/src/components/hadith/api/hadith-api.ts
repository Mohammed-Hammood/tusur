import { ApiError, request, type QueryCtx } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants/endpoints"
import type { BookCountT, HadithQueryT, HadithSearchT, HadithT } from "../types"
import { toBook, toHadith, toPage, type ApiBookT, type ApiHadithT, type ApiHadithWithNeighboursT, type ApiListT } from "./hadith-mappers"

export const HadithUrls = {
    books: () => Endpoints.hadithBooks,
    page: ({ book, allBooks, tradition, section, q, level, translated, narrator, order, page, limit }: HadithQueryT) =>
        allBooks
            ? Endpoints.hadithList({ tradition, q: q.trim(), level, translated, narrator, order, page: page + 1, limit })
            : Endpoints.hadithList({ book, section, q: q.trim(), level, translated, narrator, order, page: page + 1, limit }),
    counts: ({ tradition, q, level, translated, narrator }: HadithSearchT) => Endpoints.hadithCounts({ tradition, q: q.trim(), level, translated, narrator }),
    byIds: (ids: string[]) => Endpoints.hadithByIds(ids),
}

export const fetchBooks = ({ signal }: QueryCtx) =>
    request<ApiListT<ApiBookT>>(HadithUrls.books(), { signal }).then((list) => list.items.map(toBook))

/**
 * The API lets browsers keep the lists an hour. `fresh` (admins) skips that copy, so a correction shows at once.
 */
const freshness = (fresh: boolean): RequestCache | undefined => (fresh ? "no-store" : undefined)

export const fetchHadithPage = (query: HadithQueryT, signal?: AbortSignal, fresh = false) =>
    request<ApiListT<ApiHadithT>>(HadithUrls.page(query), { signal, cache: freshness(fresh) }).then((list) => toPage(list, query.page, query.limit))

/** How many hadith of each book match a search of every book (the books with matches, in their order). */
export const fetchHadithCounts = ({ queryKey, signal }: QueryCtx) =>
    request<ApiListT<BookCountT>>(queryKey[0], { signal }).then((list) => list.items)

export const fetchHadithByIds = ({ queryKey, signal }: QueryCtx, fresh = false) =>
    request<ApiListT<ApiHadithT>>(queryKey[0], { signal, cache: freshness(fresh) }).then((list) => toPage(list, 0))

/** The number of the hadith a reader means by a number or a reference in a book; null when there is none. */
export const findHadithNumber = (book: string, n: string): Promise<string | null> =>
    request<{ number: string }>(Endpoints.hadithFind(book, n)).then(
        (found) => found.number,
        (error) => {
            if (error instanceof ApiError && error.status === 404) return null
            throw error
        },
    )

/** The number of a hadith of the book, at random (never the browser's copy). */
export const fetchRandomHadithNumber = (book: string): Promise<string> =>
    request<ApiHadithT>(Endpoints.hadithRandom(book), { cache: "no-store" }).then((hadith) => hadith.number)

/** Every book with its counts as the API has them now (admins: the counts of translations change as they work). */
export const fetchFreshBooks = ({ signal }: QueryCtx) =>
    request<ApiListT<ApiBookT>>(HadithUrls.books(), { signal, cache: "no-store" }).then((list) => list.items.map(toBook))

export type UntranslatedT = { number: string; reference: string; remaining: number }

/** Admins: the next hadith of the book without a translation in `language`, after `after`; null when every hadith has it. */
export const fetchNextUntranslated = (book: string, language: string, after: string, token: string | null): Promise<UntranslatedT | null> =>
    request<UntranslatedT>(Endpoints.hadithUntranslated(book, language, after), { token, cache: "no-store" }).then(
        (found) => found,
        (error) => {
            if (error instanceof ApiError && error.status === 404) return null
            throw error
        },
    )

/** The hadith of the day in a book (the same for everyone all day, UTC). */
export const fetchDailyHadith = (book: string, signal?: AbortSignal) =>
    request<ApiHadithT>(Endpoints.hadithDaily(book), { signal }).then(toHadith)

/** One hadith as the API has it now (an admin's page: the server-rendered one may be up to an hour old). */
export const fetchFreshHadith = (hadith: HadithT, signal?: AbortSignal) =>
    request<ApiHadithWithNeighboursT>(Endpoints.hadithItem(hadith.bookKey, hadith.number), { signal, cache: "no-store" }).then((found) => toHadith(found.hadith))

/** What an admin can correct in a hadith (PATCH: only the fields sent change; an empty translation removes it). */
export type HadithEditT = Pick<HadithT, "arabic" | "english" | "narrator" | "persian" | "spanish" | "russian">

/** Saves an admin's corrections; the answer is the hadith as saved. */
export const saveHadithEdit = (hadith: HadithT, changes: Partial<HadithEditT>, token: string | null): Promise<HadithT> =>
    request<ApiHadithT>(Endpoints.hadithItem(hadith.bookKey, hadith.number), { method: "PATCH", token, body: changes }).then(toHadith)

/** Gives corrected fields their source text back (admins); the answer is the hadith as saved. */
export const restoreHadithFields = (hadith: HadithT, fields: string[], token: string | null): Promise<HadithT> =>
    request<ApiHadithT>(Endpoints.hadithItem(hadith.bookKey, hadith.number), { method: "PATCH", token, body: { restore: fields } }).then(toHadith)

/** One change in the history of a hadith. */
export type HadithEditRecordT = {
    id: number
    /** Who made it (profile name or handle); empty when the account was deleted. */
    user: string
    action: "edit" | "restore" | "translations"
    changes: Record<string, { old: string; new: string }>
    createdAt: string
}

type ApiEditRecordT = Omit<HadithEditRecordT, "createdAt"> & { created_at: string }

export const fetchHadithHistory = (hadith: HadithT, token: string | null, signal?: AbortSignal): Promise<HadithEditRecordT[]> =>
    request<ApiListT<ApiEditRecordT>>(Endpoints.hadithHistory(hadith.bookKey, hadith.number), { token, signal, cache: "no-store" })
        .then((list) => list.items.map(({ created_at, ...record }) => ({ ...record, createdAt: created_at })))

/**
 * Asks the site to render the hadith's page again (its server copy is kept an hour), so visitors see a correction
 * at once. Best effort: when it fails the page still follows within the hour.
 */
export const refreshHadithPage = (hadith: HadithT, token: string | null): Promise<void> =>
    fetch("/api/hadith-revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Token ${token}` } : {}) },
        body: JSON.stringify({ book: hadith.bookKey, number: hadith.number }),
    }).then(() => undefined, () => undefined)
