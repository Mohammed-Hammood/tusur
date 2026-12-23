import { request, type QueryCtx } from "@/shared/api/request"
import type { BookResponseT, BooksListResponseT } from "@/shared/types";

export const fetchBooks = ({ queryKey, signal }: QueryCtx) => request<BooksListResponseT>(queryKey[0], { signal })

export const fetchBook = ({ queryKey, signal }: QueryCtx) => request<BookResponseT>(queryKey[0], { signal })
