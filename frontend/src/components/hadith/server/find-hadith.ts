import "server-only"
import { ApiError, request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants/endpoints"
import { toBook, toHadith, type ApiHadithWithNeighboursT } from "../api/hadith-mappers"
import type { BookSummaryT, HadithT } from "../types"

export type HadithWithNeighboursT = {
    book: BookSummaryT
    hadith: HadithT
    /** The hadith before and after it in the book (null at the ends). */
    previous: HadithT | null
    next: HadithT | null
}

/** The data changes with a backend deploy or an admin's correction: the answer is kept an hour (the metadata and the page share it). */
const REVALIDATE_SECONDS = 3600

/** The cache tag of one hadith's answer: an admin's correction expires it at once (app/api/hadith-revalidate). */
export const hadithCacheTag = (bookKey: string, number: string): string => `hadith:${bookKey}:${number}`

/** One hadith by its book and number, with its neighbours in the book. Null when either is unknown. */
export async function findHadith(bookKey: string, number: string): Promise<HadithWithNeighboursT | null> {
    try {
        const found = await request<ApiHadithWithNeighboursT>(Endpoints.hadithItem(bookKey, number), {
            next: { revalidate: REVALIDATE_SECONDS, tags: [hadithCacheTag(bookKey, number)] },
        })
        return {
            book: toBook(found.book),
            hadith: toHadith(found.hadith),
            previous: found.previous && toHadith(found.previous),
            next: found.next && toHadith(found.next),
        }
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
    }
}
