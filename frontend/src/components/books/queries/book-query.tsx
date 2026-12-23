"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Endpoints } from "@/shared/constants";
import { fetchBook as queryFn } from "./books-api";
import { BookResponseT, Libraries } from "@/shared/types";

const STALE_TIME_MS = 30 * 60 * 1000;

const decode = (value: string): string => {
    try { return decodeURIComponent(value) } catch { return value }
}

export const BookQuery = () => {
    const params = useParams<{ book_id: string, library_id: Libraries }>()
    const book_id = decode(params.book_id ?? "")
    const library_id = decode(params.library_id ?? "") as Libraries

    const url = Endpoints.bookDetails({ book_id, library_id })

    const { data, isLoading, isError, refetch } = useQuery<BookResponseT, any, BookResponseT, string[]>({
        queryFn,
        queryKey: [url],
        enabled: !!url,
        staleTime: STALE_TIME_MS,
        retry: 1,
    })

    return {
        book: data?.book ?? null,
        library_id,
        isLoading,
        isError,
        refetch,
    }
}
