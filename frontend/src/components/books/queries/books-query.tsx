"use client"
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Endpoints } from "@/shared/constants";
import { DefaultBooksFilters } from "../constants";
import { fetchBooks as queryFn } from "./books-api";
import { BooksFiltersTypes, BooksListResponseT } from "@/shared/types";

/** The API keeps its answers for an hour, so there is no need to ask again sooner. */
const STALE_TIME_MS = 5 * 60 * 1000;
const GC_TIME_MS = 30 * 60 * 1000;

export const BooksQuery = () => {
    const [filters, setFilters] = useState<BooksFiltersTypes>(DefaultBooksFilters);
    const url = Endpoints.booksList(filters);

    const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery<BooksListResponseT, any, BooksListResponseT, string[]>({
        queryFn,
        queryKey: [url],
        staleTime: STALE_TIME_MS,
        gcTime: GC_TIME_MS,
        retry: 1,
        // While another page / filter is loading, keep the previous answer so the pagination does not jump.
        placeholderData: keepPreviousData,
    })

    const resetFilters = () => setFilters(DefaultBooksFilters)

    return {
        books: data?.books ?? [],
        books_count: data?.books_count ?? 0,
        isError,
        refetch,
        isLoading: isLoading || isPlaceholderData,
        setFilters,
        resetFilters,
        filters,
    }
}
