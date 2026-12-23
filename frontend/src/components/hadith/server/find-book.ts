import "server-only"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants/endpoints"
import { toBook, type ApiBookT, type ApiListT } from "../api/hadith-mappers"
import type { BookSummaryT } from "../types"

/** The books change only when the hadith are imported again: the answer is kept an hour (the metadata and the page share it). */
const REVALIDATE_SECONDS = 3600

/** Every book with its chapters, in their order. */
export async function findBooks(): Promise<BookSummaryT[]> {
    const list = await request<ApiListT<ApiBookT>>(Endpoints.hadithBooks, { next: { revalidate: REVALIDATE_SECONDS } })
    return list.items.map(toBook)
}

/** One book by its key; null when there is no such book. */
export async function findBook(key: string): Promise<BookSummaryT | null> {
    return (await findBooks()).find((book) => book.key === key) ?? null
}
