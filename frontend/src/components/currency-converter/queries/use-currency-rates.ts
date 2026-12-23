"use client"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { RATES_STALE_MS } from "../constants"
import { fetchCurrencyRates } from "./currency-converter-api"

/**
 * Rates of `base`, cached by react-query. After a swap the previous rates stay (cross rate) until
 * the new ones arrive, so the result never blinks. Nothing is fetched until `enabled`.
 */
export function useCurrencyRates(base: string, enabled: boolean) {
    return useQuery({
        queryKey: ["currency-rates", base],
        queryFn: () => fetchCurrencyRates(base),
        enabled,
        staleTime: RATES_STALE_MS,
        gcTime: 2 * RATES_STALE_MS,
        retry: 1,
        refetchOnWindowFocus: false,
        placeholderData: keepPreviousData,
    })
}
