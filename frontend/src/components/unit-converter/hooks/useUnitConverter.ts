"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store";
import { categorySlug, DEFAULT_UNIT_CATEGORY, isUnitOf, parseUnitCategory, unitCategory, type UnitCategoryT } from "../constants";
import { convertUnit, isLinear, parseValue, sanitizeValue } from "../lib";
import { useUnitConverterStore } from "../store";
import type { UnitConverterSettingsT, UnitDecimalsT, UnitHistoryItemT, UnitPairT } from "../types";

// kept here too: the hooks' users import them from "../hooks"
export { categorySlug, parseUnitCategory } from "../constants";

const defaultPair = (category: UnitCategoryT): UnitPairT => {
    const { from, to } = unitCategory(category)
    return { from, to }
}

/**
 * State of the unit converter page.
 * - everything works offline: the units and their factors are in constants/units.ts;
 * - value, category, units and decimals are saved on this device (`useUnitConverterStore`, read after mount so the
 *   server and the client markup match); each category remembers its own pair of units;
 *   the category in the URL (/unit-converter/length) wins over the saved one;
 * - the history ("recent actions") gets an entry when the user presses Convert.
 */
export function useUnitConverter(categoryParam?: string) {
    const [ready, setReady] = useState(false)
    const [category, setCategoryState] = useState<UnitCategoryT>(() => parseUnitCategory(categoryParam) ?? DEFAULT_UNIT_CATEGORY)
    const [valueText, setValueText] = useState("1")
    const [decimals, setDecimalsState] = useState<UnitDecimalsT>("auto")
    const [pairs, setPairs] = useState<UnitConverterSettingsT["pairs"]>({})
    const [history, setHistory] = useState<UnitHistoryItemT[]>([])

    // The saved settings live on the device, so they can only be read after hydration (reading them during
    // the first render would make the server and the client markup differ): one extra render, on mount only.
    useEffect(() => {
        void loadSavedData(useUnitConverterStore).then(() => {
            const saved = useUnitConverterStore.getState()
            setCategoryState(parseUnitCategory(categoryParam) ?? saved.category)
            setValueText(saved.value)
            setDecimalsState(saved.decimals)
            setPairs(saved.pairs)
            setHistory(saved.history)
            setReady(true)
        })
        // only once: later changes of the URL come from this hook itself
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Save the settings.
    useEffect(() => {
        if (!ready) return
        useUnitConverterStore.getState().setSettings({ category, value: valueText, decimals, pairs })
    }, [ready, category, valueText, decimals, pairs])

    // Keep the address in step with the category (shareable link) without reloading the page.
    useEffect(() => {
        if (!ready) return
        const { pathname, search, hash } = window.location
        if (!/\/unit-converter\/[^/]+$/.test(pathname)) return
        const next = pathname.replace(/[^/]+$/, categorySlug(category))
        if (next !== pathname) window.history.replaceState(window.history.state, "", `${next}${search}${hash}`)
    }, [ready, category])

    const { from, to } = pairs[category] ?? defaultPair(category)
    const definition = unitCategory(category)
    const value = parseValue(valueText)
    const result = useMemo(() => convertUnit(category, value, from, to), [category, value, from, to])
    /** 1 `from` = `rate` `to`, for the units that are a plain multiple of each other. */
    const rate = useMemo(
        () => (isLinear(category, from, to) ? convertUnit(category, 1, from, to) : null),
        [category, from, to],
    )

    /** The same value in every unit of the category. */
    const all = useMemo(
        () => definition.units.map(unit => ({ unit, value: convertUnit(category, value, from, unit.id) })),
        [definition, category, value, from],
    )

    const setPair = useCallback((pair: UnitPairT) => setPairs(current => ({ ...current, [category]: pair })), [category])

    const setValue = useCallback((raw: string) => setValueText(sanitizeValue(raw)), [])
    const setDecimals = useCallback((next: UnitDecimalsT) => setDecimalsState(next), [])
    const setCategory = useCallback((next: UnitCategoryT) => setCategoryState(next), [])

    /** Choosing the unit that is on the other side swaps them instead of showing "km to km". */
    const setFrom = useCallback((id: string) => {
        if (!isUnitOf(category, id)) return
        setPair(id === to ? { from: id, to: from } : { from: id, to })
    }, [category, from, to, setPair])
    const setTo = useCallback((id: string) => {
        if (!isUnitOf(category, id)) return
        setPair(id === from ? { from: to, to: id } : { from, to: id })
    }, [category, from, to, setPair])
    const swap = useCallback(() => setPair({ from: to, to: from }), [from, to, setPair])

    /** Back to 1 and the default units of the current category. */
    const reset = useCallback(() => {
        setValueText("1")
        setDecimalsState("auto")
        setPairs(current => {
            const next = { ...current }
            delete next[category]
            return next
        })
    }, [category])
    const isDefault = valueText === "1" && decimals === "auto" && !pairs[category]

    /** Saves the current conversion to the history. */
    const convert = useCallback(() => {
        if (result === null || valueText.trim() === "" || !Number.isFinite(Number(valueText))) return
        setHistory(useUnitConverterStore.getState().addHistory({ category, value, from, to, result }))
    }, [category, value, valueText, from, to, result])

    const applyHistory = useCallback((item: UnitHistoryItemT) => {
        setCategoryState(item.category)
        setValueText(String(item.value))
        setPairs(current => ({ ...current, [item.category]: { from: item.from, to: item.to } }))
    }, [])
    const removeFromHistory = useCallback((id: string) => setHistory(useUnitConverterStore.getState().removeHistory(id)), [])
    const clearHistory = useCallback(() => setHistory(useUnitConverterStore.getState().clearHistory()), [])

    const activeHistoryId = useMemo(
        () => history.find(item =>
            item.category === category && item.value === value && item.from === from && item.to === to)?.id ?? null,
        [history, category, value, from, to],
    )

    return {
        ready, category, definition, valueText, value, from, to, decimals,
        result, rate, all, history, activeHistoryId, isDefault,
        setCategory, setValue, setFrom, setTo, swap, setDecimals, reset, convert,
        applyHistory, removeFromHistory, clearHistory,
    }
}

export type UnitConverterT = ReturnType<typeof useUnitConverter>
