"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store";
import { solveTSP } from "../lib";
import { TSP_DEFAULT_CITIES, TSP_EXAMPLE_VALUES, TSP_INFINITY, TSP_MAX_CITIES, TSP_MIN_CITIES } from "../constants"
import { useTspStore } from "../store";
import type { TSPMatrixTypes } from "../types";
import type { TSPProblemT, TSPResultT, TSPStatusT } from "../types";

/** A finished number: 12, 12.5, 12. or .5 */
const NUMBER = /^(\d+\.?\d*|\.\d+)$/
/** What may be typed: digits with one dot, or a minus (only "-1" is kept, see `setCell`). */
const TYPING = /^-?\d*\.?\d*$/
const MAX_LENGTH = 8
const NO_PROBLEM: TSPProblemT = { empty: [], invalid: [] }

const randomCost = () => String(1 + Math.floor(Math.random() * 99))

export const isDiagonal = (index: number, size: number) => Math.floor(index / size) === index % size

const mirrorIndex = (index: number, size: number) => (index % size) * size + Math.floor(index / size)

/** Copies the upper triangle into the lower one, so the matrix is symmetric. */
const symmetrize = (values: string[], size: number): string[] => {
    const next = [...values]
    for (let row = 0; row < size; row++)
        for (let col = 0; col < row; col++) next[row * size + col] = values[col * size + row]
    return next
}

/** A matrix of another size: the cells that exist are kept, the new ones get random costs. */
const resizeValues = (values: string[], from: number, to: number, symmetric: boolean): string[] => {
    const next: string[] = []
    for (let row = 0; row < to; row++)
        for (let col = 0; col < to; col++) {
            if (row === col) next.push(TSP_INFINITY)
            else if (row < from && col < from) next.push(values[row * from + col])
            else next.push(randomCost())
        }
    return symmetric ? symmetrize(next, to) : next
}

const randomValues = (size: number, symmetric: boolean): string[] => {
    const next = Array.from({ length: size * size }, (_, i) => (isDiagonal(i, size) ? TSP_INFINITY : randomCost()))
    return symmetric ? symmetrize(next, size) : next
}

const emptyValues = (size: number): string[] =>
    Array.from({ length: size * size }, (_, i) => (isDiagonal(i, size) ? TSP_INFINITY : ""))

/** Looks for cells that stop the calculation. The diagonal is never checked (a city has no road to itself). */
export const findProblem = (values: string[], size: number): TSPProblemT => {
    const problem: TSPProblemT = { empty: [], invalid: [] }
    values.forEach((raw, index) => {
        if (isDiagonal(index, size)) return
        const value = raw.trim()
        if (value === "") problem.empty.push(index)
        else if (value !== TSP_INFINITY && !NUMBER.test(value)) problem.invalid.push(index)
    })
    return problem
}

/** The cost matrix for the solver: -1 stays -1 (no road). */
const toMatrix = (values: string[], size: number): number[][] =>
    Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, col) => {
            if (row === col) return -1
            const value = values[row * size + col].trim()
            return value === TSP_INFINITY ? -1 : parseFloat(value)
        }))

/**
 * State of the TSP page. The history lives in localStorage (`useTspStore`),
 * so it is read after mount and the server and client markup match.
 */
export function useTsp() {
    const [size, setSizeState] = useState(TSP_DEFAULT_CITIES)
    const [values, setValues] = useState<string[]>(TSP_EXAMPLE_VALUES)
    const [start, setStartState] = useState(0)
    const [symmetric, setSymmetricState] = useState(false)
    const [status, setStatus] = useState<TSPStatusT>("idle")
    const [result, setResult] = useState<TSPResultT | null>(null)
    const [problem, setProblem] = useState<TSPProblemT>(NO_PROBLEM)
    const [history, setHistory] = useState<TSPMatrixTypes[]>([])

    useEffect(() => {
        void loadSavedData(useTspStore).then(() => setHistory(useTspStore.getState().matrices))
    }, [])

    /** Whatever was shown (result, problems) is out of date after any change of the matrix. */
    const resetOutput = useCallback(() => {
        setStatus("idle")
        setResult(null)
        setProblem(NO_PROBLEM)
    }, [])

    const setSize = useCallback((next: number) => {
        const to = Math.min(TSP_MAX_CITIES, Math.max(TSP_MIN_CITIES, Math.round(next)))
        if (to === size) return
        setValues(current => resizeValues(current, size, to, symmetric))
        setSizeState(to)
        setStartState(current => Math.min(current, to - 1))
        resetOutput()
    }, [size, symmetric, resetOutput])

    const setStart = useCallback((next: number) => {
        setStartState(Math.min(size - 1, Math.max(0, next)))
        resetOutput()
    }, [size, resetOutput])

    const setSymmetric = useCallback((next: boolean) => {
        setSymmetricState(next)
        if (next) {
            setValues(current => symmetrize(current, size))
            resetOutput()
        }
    }, [size, resetOutput])

    /** Typing in a cell. Only numbers are accepted; a minus is accepted only as "-1" (no road). */
    const setCell = useCallback((index: number, raw: string) => {
        if (isDiagonal(index, size)) return
        const value = raw.trim()
        if (value.length > MAX_LENGTH || !TYPING.test(value)) return
        if (value.startsWith("-") && value !== "-" && value !== TSP_INFINITY) return

        setValues(current => {
            const next = [...current]
            next[index] = value
            if (symmetric) next[mirrorIndex(index, size)] = value
            return next
        })
        setStatus(current => (current === "solved" || current === "no_route" ? "idle" : current))
        setResult(null)
        setProblem(current => {
            const mirror = mirrorIndex(index, size)
            return {
                empty: current.empty.filter(i => i !== index && !(symmetric && i === mirror)),
                invalid: current.invalid.filter(i => i !== index && !(symmetric && i === mirror)),
            }
        })
    }, [size, symmetric])

    const calculate = useCallback(() => {
        const found = findProblem(values, size)
        if (found.empty.length > 0 || found.invalid.length > 0) {
            setProblem(found)
            setResult(null)
            setStatus("invalid")
            return
        }

        const startedAt = performance.now()
        const solution = solveTSP(toMatrix(values, size), start)
        const ms = Math.round((performance.now() - startedAt) * 10) / 10

        setProblem(NO_PROBLEM)
        if (!solution) {
            setResult(null)
            setStatus("no_route")
            return
        }

        setResult({ ...solution, ms })
        setStatus("solved")

        setHistory(useTspStore.getState().saveMatrix({
            matrix_values: values,
            final_path: solution.final_path,
            minimum_cost: solution.minimum_cost,
            cities_number: size,
        }))
    }, [values, size, start])

    const loadExample = useCallback(() => {
        setSizeState(TSP_DEFAULT_CITIES)
        setValues(TSP_EXAMPLE_VALUES)
        setStartState(0)
        resetOutput()
    }, [resetOutput])

    const randomize = useCallback(() => {
        setValues(randomValues(size, symmetric))
        resetOutput()
    }, [size, symmetric, resetOutput])

    const clearMatrix = useCallback(() => {
        setValues(emptyValues(size))
        resetOutput()
    }, [size, resetOutput])

    /** Puts a saved calculation back: its matrix, its start city and its result. */
    const applyHistory = useCallback((item: TSPMatrixTypes) => {
        if (item.matrix_values.length !== item.cities_number * item.cities_number) return
        setSizeState(item.cities_number)
        setValues(item.matrix_values)
        setStartState(item.final_path[0] ?? 0)
        setResult({ final_path: item.final_path, minimum_cost: item.minimum_cost })
        setProblem(NO_PROBLEM)
        setStatus("solved")
    }, [])

    const removeFromHistory = useCallback((id: string) => {
        setHistory(useTspStore.getState().removeMatrix(id))
    }, [])

    const clearHistory = useCallback(() => {
        useTspStore.getState().clearMatrices()
        setHistory([])
    }, [])

    const activeHistoryId = useMemo(() => {
        const key = JSON.stringify(values)
        return history.find(item => item.cities_number === size && JSON.stringify(item.matrix_values) === key)?.id ?? null
    }, [history, values, size])

    return {
        size, values, start, symmetric, status, result, problem, history, activeHistoryId,
        setSize, setStart, setSymmetric, setCell, calculate,
        loadExample, randomize, clearMatrix,
        applyHistory, removeFromHistory, clearHistory,
    }
}

export type TspT = ReturnType<typeof useTsp>
