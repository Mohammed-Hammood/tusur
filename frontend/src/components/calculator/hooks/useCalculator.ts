"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store";
import type { CalculatorAngleT, CalculatorModeT } from "@/shared/types";
import { useCalculatorStore } from "../store";
import type { CalculatorHistoryItemT } from "../types";
import { CalculatorError, calculate, type CalculatorErrorCode } from "@/shared/lib";

const OPERATORS = "+-*/^"
const SIMPLE_NUMBER = /^-?[0-9.]+(e[+-]?[0-9]+)?$/

const isOperator = (char: string | undefined) => !!char && OPERATORS.includes(char)
const countOf = (text: string, char: string) => text.split(char).length - 1

/**
 * State of the calculator page. History, memory and settings live in localStorage (`useCalculatorStore`),
 * so they are read after mount (`ready`) and the server/client markup match.
 *
 * `expression` is what was typed, `result` is shown after "=" (`fresh` is true until the next key):
 * a number/function key then starts a new calculation, an operator continues from the result.
 */
export function useCalculator() {
    const [ready, setReady] = useState(false)
    const [expression, setExpression] = useState("")
    const [result, setResult] = useState<string | null>(null)
    const [error, setError] = useState<CalculatorErrorCode | null>(null)
    const [fresh, setFresh] = useState(false)
    const [mode, setModeState] = useState<CalculatorModeT>("standard")
    const [angle, setAngleState] = useState<CalculatorAngleT>("deg")
    const [memory, setMemoryState] = useState("0")
    const [history, setHistory] = useState<CalculatorHistoryItemT[]>([])

    useEffect(() => {
        void loadSavedData(useCalculatorStore).then(() => {
            const saved = useCalculatorStore.getState()
            setModeState(saved.settings.mode)
            setAngleState(saved.settings.angle)
            setMemoryState(saved.memory)
            setHistory(saved.history)
            setReady(true)
        })
    }, [])

    const hasMemory = memory !== "0"

    /** Live result while typing (hidden when it would only repeat the typed number). */
    const preview = useMemo(() => {
        if (fresh || !expression || SIMPLE_NUMBER.test(expression)) return null
        try { return calculate(expression, angle) } catch { return null }
    }, [expression, angle, fresh])

    const fail = (code: CalculatorErrorCode) => { setError(code); setFresh(false) }

    /** Adds text; right after "=" a new calculation starts instead (unless `continueFromResult`). */
    const append = useCallback((text: string, continueFromResult = false) => {
        setError(null)
        setResult(null)
        if (fresh) {
            setExpression(continueFromResult && result ? result + text : text)
            setFresh(false)
        } else {
            setExpression(current => current + text)
        }
    }, [fresh, result])

    const inputDigit = (digit: string) => append(digit)

    const inputDot = () => {
        if (fresh || !expression) return append("0.")
        const number = /[0-9.]*$/.exec(expression)?.[0] ?? ""
        if (number.includes(".")) return
        append(number ? "." : "0.")
    }

    const inputOperator = (op: string) => {
        if (fresh && result) return append(op, true)
        if (!expression) {
            if (op === "-" || op === "+") append(op)
            return
        }
        const last = expression.at(-1)
        if (isOperator(last)) {
            // "5*-" is allowed (negative number), anything else replaces the previous operator
            if (op === "-" && last !== "-" && last !== "+") return append(op)
            const base = expression.slice(0, -1)
            if (!base && op !== "-" && op !== "+") return
            setError(null)
            setExpression(base + op)
            return
        }
        if (last === "(" && op !== "-" && op !== "+") return
        append(op)
    }

    const inputFunction = (name: string) => append(`${name}(`)
    const inputConstant = (name: string) => append(name)

    const inputPostfix = (symbol: "!" | "%") => {
        if (fresh && result) return append(symbol, true)
        const last = expression.at(-1)
        if (!last || isOperator(last) || last === "(") return
        append(symbol)
    }

    const openBracket = () => append("(")
    const closeBracket = () => {
        if (fresh) return
        if (countOf(expression, "(") <= countOf(expression, ")")) return
        if (isOperator(expression.at(-1)) || expression.at(-1) === "(") return
        append(")")
    }

    const backspace = () => {
        setError(null)
        if (fresh) { // go back to editing the calculation
            setFresh(false)
            setResult(null)
            return
        }
        // a function is removed together with its bracket: "sin(" -> ""
        setExpression(current => /[a-z]+\($/.test(current)
            ? current.replace(/[a-z]+\($/, "")
            : current.slice(0, -1))
    }

    const clearAll = () => {
        setExpression("")
        setResult(null)
        setError(null)
        setFresh(false)
    }

    const toggleSign = () => {
        const target = fresh && result ? result : expression
        if (!target) return
        let next: string
        if (SIMPLE_NUMBER.test(target)) next = target.startsWith("-") ? target.slice(1) : `-${target}`
        else if (/^-\(.*\)$/.test(target)) next = target.slice(2, -1)
        else next = `-(${target})`
        setExpression(next)
        setResult(null)
        setError(null)
        setFresh(false)
    }

    const equals = () => {
        if (!expression || (fresh && result)) return
        try {
            const value = calculate(expression, angle)
            setResult(value)
            setError(null)
            setFresh(true)
            setHistory(useCalculatorStore.getState().addHistory({ expression, result: value, mode }))
        } catch (e) {
            setResult(null)
            fail(e instanceof CalculatorError ? e.code : "syntax")
        }
    }

    /** The number on display: the result, or the expression calculated now. */
    const currentValue = (): number | null => {
        const source = fresh && result ? result : expression
        if (!source) return null
        try { return Number(calculate(source, angle)) } catch (e) {
            fail(e instanceof CalculatorError ? e.code : "syntax")
            return null
        }
    }

    const saveMemory = (value: string) => {
        setMemoryState(value)
        useCalculatorStore.getState().setMemory(value)
    }
    const memoryClear = () => saveMemory("0")
    const memoryRecall = () => append(memory.startsWith("-") ? `(${memory})` : memory)
    const memoryAdd = (sign: 1 | -1) => {
        const value = currentValue()
        if (value === null) return
        saveMemory(calculate(`${memory}${sign === 1 ? "+" : "-"}(${value})`, angle))
    }

    const setMode = (next: CalculatorModeT) => {
        setModeState(next)
        useCalculatorStore.getState().setSettings({ mode: next })
    }
    const setAngle = (next: CalculatorAngleT) => {
        setAngleState(next)
        useCalculatorStore.getState().setSettings({ angle: next })
    }

    const applyHistoryItem = (item: CalculatorHistoryItemT, part: "expression" | "result") => {
        setError(null)
        setResult(null)
        setFresh(false)
        const text = part === "result" ? item.result : item.expression
        if (fresh || !expression || part === "expression") setExpression(text)
        else setExpression(current => current + (item.result.startsWith("-") ? `(${text})` : text))
    }
    const removeHistoryItem = (id: string) => setHistory(useCalculatorStore.getState().removeHistory(id))
    const clearHistory = () => setHistory(useCalculatorStore.getState().clearHistory())

    return {
        ready, mode, angle, memory, hasMemory, history,
        expression, result, preview, error, fresh,
        inputDigit, inputDot, inputOperator, inputFunction, inputConstant, inputPostfix,
        openBracket, closeBracket, backspace, clearAll, toggleSign, equals,
        memoryClear, memoryRecall, memoryAdd,
        setMode, setAngle,
        applyHistoryItem, removeHistoryItem, clearHistory,
    }
}

export type CalculatorT = ReturnType<typeof useCalculator>
