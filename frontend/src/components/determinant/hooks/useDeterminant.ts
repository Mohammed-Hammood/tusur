"use client"
import { useCallback, useEffect, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store";
import { det2x2, det3x3, det4x4, det5x5, det6x6 } from "../lib";
import { DETERMINANT_MAX_SIZE, DETERMINANT_MIN_SIZE } from "../constants";
import { useDeterminantStore } from "../store";
import type { DeterminantHistoryItemT } from "../types";

export { DETERMINANT_MAX_SIZE, DETERMINANT_MIN_SIZE }
export const DETERMINANT_SIZES = [2, 3, 4, 5, 6]

/** What may be typed in a cell: an optional minus, digits and one dot. */
const TYPING = /^-?\d*\.?\d*$/
/** A finished number: -12, 12.5, 12. or .5 */
const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/
const MAX_LENGTH = 10

const CALCULATORS: Record<number, (values: number[]) => number> = {
    2: det2x2,
    3: det3x3,
    4: det4x4,
    5: det5x5,
    6: det6x6,
}

export type DeterminantErrorT = "required" | "invalid" | "too_large" | null

const emptyValues = (size: number): string[] => Array.from({ length: size * size }, () => "")

/** A matrix of another size: the cells that exist in both are kept. */
const resizeValues = (values: string[], from: number, to: number): string[] => {
    const next = emptyValues(to)
    for (let row = 0; row < Math.min(from, to); row++)
        for (let col = 0; col < Math.min(from, to); col++) next[row * to + col] = values[row * from + col] ?? ""
    return next
}

/** Floating point noise (1.0000000000000002) is rounded away. */
const tidy = (value: number): number => Number(value.toFixed(10)) + 0

/**
 * State of the determinant page. The size and the history live in localStorage (`useDeterminantStore`),
 * so they are read after mount (`ready`) and the server/client markup match.
 */
export function useDeterminant() {
    const [ready, setReady] = useState(false)
    const [size, setSizeState] = useState(3)
    const [values, setValues] = useState<string[]>(() => emptyValues(3))
    const [result, setResult] = useState<number | null>(null)
    const [error, setError] = useState<DeterminantErrorT>(null)
    /** Indexes of the cells that stopped the calculation (empty or not a number). */
    const [badCells, setBadCells] = useState<number[]>([])
    const [history, setHistory] = useState<DeterminantHistoryItemT[]>([])

    useEffect(() => {
        void loadSavedData(useDeterminantStore).then(() => {
            const saved = useDeterminantStore.getState()
            setSizeState(saved.size)
            setValues(emptyValues(saved.size))
            setHistory(saved.history)
            setReady(true)
        })
    }, [])

    const resetOutput = () => {
        setResult(null)
        setError(null)
        setBadCells([])
    }

    const setSize = useCallback((next: number) => {
        const to = Math.min(DETERMINANT_MAX_SIZE, Math.max(DETERMINANT_MIN_SIZE, next))
        if (to === size) return
        setValues(current => resizeValues(current, size, to))
        setSizeState(to)
        resetOutput()
        useDeterminantStore.getState().setSize(to)
    }, [size])

    const setCell = useCallback((index: number, value: string) => {
        if (!TYPING.test(value) || value.length > MAX_LENGTH) return
        setValues(current => current.map((item, i) => (i === index ? value : item)))
        setResult(null)
        setError(null)
        setBadCells(current => current.filter(i => i !== index))
    }, [])

    const calculate = useCallback(() => {
        const empty: number[] = []
        const invalid: number[] = []
        values.forEach((raw, index) => {
            const value = raw.trim()
            if (!value) empty.push(index)
            else if (!NUMBER.test(value)) invalid.push(index)
        })
        if (empty.length || invalid.length) {
            setResult(null)
            setBadCells([...empty, ...invalid])
            setError(invalid.length ? "invalid" : "required")
            return
        }
        const raw = CALCULATORS[size](values.map(Number))
        if (!Number.isFinite(raw)) {
            setResult(null)
            setBadCells([])
            setError("too_large")
            return
        }
        const value = tidy(raw)
        setBadCells([])
        setError(null)
        setResult(value)
        setHistory(useDeterminantStore.getState().addHistory({ size, values: [...values], result: value }))
    }, [values, size])

    const clear = useCallback(() => {
        setValues(emptyValues(size))
        resetOutput()
    }, [size])

    const fillRandom = useCallback(() => {
        setValues(Array.from({ length: size * size }, () => String(Math.floor(Math.random() * 19) - 9)))
        resetOutput()
    }, [size])

    const applyHistoryItem = useCallback((item: DeterminantHistoryItemT) => {
        setSizeState(item.size)
        setValues(item.values)
        setResult(item.result)
        setError(null)
        setBadCells([])
        useDeterminantStore.getState().setSize(item.size)
    }, [])

    const removeHistoryItem = useCallback((id: string) => setHistory(useDeterminantStore.getState().removeHistory(id)), [])
    const clearHistory = useCallback(() => setHistory(useDeterminantStore.getState().clearHistory()), [])

    return {
        ready, size, values, result, error, badCells, history,
        setSize, setCell, calculate, clear, fillRandom,
        applyHistoryItem, removeHistoryItem, clearHistory,
    }
}

export type DeterminantT = ReturnType<typeof useDeterminant>
