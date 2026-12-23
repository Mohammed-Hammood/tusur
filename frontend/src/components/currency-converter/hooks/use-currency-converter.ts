"use client"
import { useCallback, useEffect, useMemo } from "react"
import { useShallow } from "zustand/react/shallow"
import { POPULAR_CURRENCIES } from "../constants"
import { crossRate, parseAmount } from "../lib"
import { useCurrencyRates } from "../queries"
import { useCurrencyConverterStore } from "../store"
import type { CurrencyStatusT } from "../types"

/**
 * State of the currency converter page.
 * - amount, currencies and decimals are saved on this device (the store, read after mount so the
 *   server and the client markup match); a pair in the URL (/currency-converter/USD-EUR) wins over the saved one;
 * - rates come from a free API (see `fetchCurrencyRates`) and are cached by react-query;
 * - the history ("recent actions") gets an entry when the user presses Convert.
 */
export function useCurrencyConverter(pair?: string) {
    const store = useCurrencyConverterStore(useShallow((s) => s))
    const { ready, amount: amountText, from, to, decimals, history, load, addHistory } = store

    // the saved settings are in the browser: read after mounting (only once: later changes of the URL come from here)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => load(pair), [load])

    // Keep the address in step with the pair (shareable link) without reloading the page.
    useEffect(() => {
        if (!ready) return
        const { pathname, search, hash } = window.location
        if (!/\/currency-converter\/[^/]+$/.test(pathname)) return
        const next = pathname.replace(/[^/]+$/, `${from}-${to}`)
        if (next !== pathname) window.history.replaceState(window.history.state, "", `${next}${search}${hash}`)
    }, [ready, from, to])

    const ratesQuery = useCurrencyRates(from, ready)
    const { data, isError, isFetching, refetch } = ratesQuery

    const amount = parseAmount(amountText)
    const rate = useMemo(() => crossRate(data, from, to), [data, from, to])
    const result = rate === null ? null : amount * rate

    const status: CurrencyStatusT =
        rate !== null ? "ready"
            : isError ? "error"
                : data && !isFetching ? "unavailable"
                    : "loading"

    /** The same amount in the popular currencies (the "From" currency is left out). */
    const popular = useMemo(
        () => POPULAR_CURRENCIES
            .filter(code => code !== from)
            .map(code => {
                const value = crossRate(data, from, code)
                return { code, rate: value, value: value === null ? null : amount * value }
            })
            .filter(item => item.rate !== null),
        [data, from, amount],
    )

    const refresh = useCallback(() => { void refetch() }, [refetch])

    /** Saves the current conversion to the history. */
    const convert = useCallback(() => {
        if (rate === null || result === null || amount <= 0) return
        addHistory({ amount, from, to, rate, result })
    }, [rate, result, amount, from, to, addHistory])

    const activeHistoryId = useMemo(
        () => history.find(item => item.amount === amount && item.from === from && item.to === to)?.id ?? null,
        [history, amount, from, to],
    )

    return {
        ready, amountText, amount, from, to, decimals,
        rate, result, status, popular, history, activeHistoryId,
        updated: data?.updated ?? null,
        source: data?.source ?? null,
        isFetching,
        setAmount: store.setAmount, setFrom: store.setFrom, setTo: store.setTo, swap: store.swap,
        setDecimals: store.setDecimals, reset: store.reset, refresh, convert,
        applyHistory: store.applyHistory, removeFromHistory: store.removeFromHistory, clearHistory: store.clearHistory,
    }
}

export type CurrencyConverterT = ReturnType<typeof useCurrencyConverter>
