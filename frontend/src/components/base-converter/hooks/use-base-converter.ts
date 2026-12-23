"use client"
import { useEffect, useMemo, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store"
import { useBaseConverterStore } from "../store"
import { MAX_SHOWN_BASES, formatNumber, groupDigits, isBase, parseNumber, type ParseResultT } from "../lib"

export type BaseRowT = {
    base: number
    /** What the row shows: the typed text in the row being edited, the converted number in the others. */
    text: string
    /** The fraction does not end in this base: it was cut. */
    cut: boolean
    /** The row the number was typed in. */
    active: boolean
}

/**
 * The base converter: the number is typed in any shown base, and every other base shows it at once, so any
 * base converts to any other, both ways. The number, bases and settings are saved on this device (read after
 * mount, so the server and the first client render match).
 */
export function useBaseConverter() {
    const state = useBaseConverterStore()
    const [ready, setReady] = useState(false)
    useEffect(() => {
        void loadSavedData(useBaseConverterStore).then(() => setReady(true))
    }, [])

    const { value, base, bases, precision, lowercase, group, stepsTo } = state
    const parsed: ParseResultT = useMemo(() => parseNumber(value, base), [value, base])

    const rows: BaseRowT[] = useMemo(() => bases.map(rowBase => {
        if (rowBase === base) return { base: rowBase, text: value, cut: false, active: true }
        if (!parsed.ok) return { base: rowBase, text: "", cut: false, active: false }
        const { text, cut } = formatNumber(parsed.value, rowBase, { precision, lowercase })
        return { base: rowBase, text: group ? groupDigits(text, rowBase) : text, cut, active: false }
    }), [bases, base, value, parsed, precision, lowercase, group])

    /** The number in `toBase`, as plain text (for moving the input to another base). */
    const plain = (toBase: number) => (parsed.ok ? formatNumber(parsed.value, toBase, { precision, lowercase }).text : "")

    const setValue = (text: string, inBase: number) => state.set({ value: text, base: inBase })

    const addBase = (newBase: number) => {
        if (!isBase(newBase) || bases.includes(newBase) || bases.length >= MAX_SHOWN_BASES) return
        state.set({ bases: [...bases, newBase].sort((a, b) => a - b) })
    }

    const removeBase = (oldBase: number) => {
        if (bases.length <= 1 || !bases.includes(oldBase)) return
        const left = bases.filter(b => b !== oldBase)
        // the number was typed in this base: keep it, written in the first base that stays
        if (oldBase === base) state.set({ bases: left, base: left[0], value: plain(left[0]) })
        else state.set({ bases: left })
    }

    /** The steps go from the base the number was typed in to `stepsTo` (another base when they are the same). */
    const stepsTarget = stepsTo !== base ? stepsTo : (bases.find(b => b !== base) ?? (base === 10 ? 2 : 10))

    return {
        ready,
        ...state,
        parsed,
        rows,
        stepsTarget,
        canAdd: bases.length < MAX_SHOWN_BASES,
        setValue,
        addBase,
        removeBase,
        clear: () => setValue("", base),
    }
}

export type BaseConverterT = ReturnType<typeof useBaseConverter>
