"use client"
import { useCallback, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Endpoints } from "@/shared/constants";
import { useAuth } from "@/components/shared/hooks";
import { DefaultQuotesFilters } from "../constants";
import { QuotesFiltersTypes } from "@/shared/types";
import { fetchQuotes as queryFn } from "./quotes-api";

/**
 * The quotes page: the list for the filters. The previous page stays on screen while the next one loads.
 * `initialQuery`: a search to start with (`/quotes?query=...`, e.g. a quote opened from the favorites).
 */
export const useQuotesQuery = (initialQuery = "") => {
    const [filters, setFilters] = useState<QuotesFiltersTypes>(() => ({ ...DefaultQuotesFilters, query: initialQuery.trim().slice(0, 500) }));
    const { token } = useAuth()
    const url = Endpoints.quotes(filters)
    const queryKey = token ? [url, token] : [url]

    const { isPending, isPlaceholderData, data } = useQuery({
        queryKey,
        queryFn,
        placeholderData: keepPreviousData,
    })
    const resetFilters = useCallback(() => setFilters(DefaultQuotesFilters), [])

    return {
        quotes: data?.quotes ?? [],
        quotes_count: data?.quotes_count ?? 0,
        isLoading: isPending || isPlaceholderData,
        /** The key of the list on screen (a like updates it in place). */
        queryKey,
        filters,
        setFilters,
        resetFilters,
    }
}
