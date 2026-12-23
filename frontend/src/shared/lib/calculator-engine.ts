import type { CalculatorAngleT } from "@/shared/types";

/** Reasons a calculation can fail; the page translates them (error_<code> in calculator.json). */
export type CalculatorErrorCode = "empty" | "syntax" | "divide_by_zero" | "domain" | "overflow"

export class CalculatorError extends Error {
    code: CalculatorErrorCode
    constructor(code: CalculatorErrorCode) {
        super(code)
        this.code = code
    }
}

type Token =
    | { type: "num"; value: number }
    | { type: "id"; value: string }
    | { type: "op"; value: string }

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E }

const factorial = (n: number): number => {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new CalculatorError("domain")
    let result = 1
    for (let i = 2; i <= n; i++) result *= i
    return result
}

/** Functions of the scientific keypad (angles are handled by `evaluate`). */
export const FUNCTION_NAMES = [
    "sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh",
    "sqrt", "cbrt", "ln", "log", "exp", "abs",
] as const

const tokenize = (input: string): Token[] => {
    const text = input
        .replace(/[×·]/g, "*")
        .replace(/÷/g, "/")
        .replace(/[−–]/g, "-")
        .replace(/π/g, "pi")
        .replace(/√/g, "sqrt")
    const tokens: Token[] = []
    let i = 0
    while (i < text.length) {
        const ch = text[i]
        if (/\s/.test(ch)) { i++; continue }
        if (/[0-9.]/.test(ch)) {
            let j = i
            while (j < text.length && /[0-9.]/.test(text[j])) j++
            // exponent form of a result, e.g. 1.5e-9
            const exp = /^e[+-]?[0-9]+/.exec(text.slice(j))
            if (exp) j += exp[0].length
            const raw = text.slice(i, j)
            if ((raw.split("e")[0].match(/\./g) ?? []).length > 1 || raw === ".") throw new CalculatorError("syntax")
            tokens.push({ type: "num", value: Number(raw) })
            i = j
        } else if (/[a-z]/i.test(ch)) {
            let j = i
            while (j < text.length && /[a-z]/i.test(text[j])) j++
            tokens.push({ type: "id", value: text.slice(i, j).toLowerCase() })
            i = j
        } else if ("+-*/^%!()".includes(ch)) {
            tokens.push({ type: "op", value: ch })
            i++
        } else {
            throw new CalculatorError("syntax")
        }
    }
    return tokens
}

/**
 * Evaluates a math expression without `eval`.
 * Supports + - * / ^ % (percent) ! (factorial), brackets, implicit multiplication (2pi, 3(4+1)),
 * constants (pi, e) and the functions in FUNCTION_NAMES. A missing closing bracket is added.
 */
export function evaluate(expression: string, angle: CalculatorAngleT = "deg"): number {
    const tokens = tokenize(expression)
    if (tokens.length === 0) throw new CalculatorError("empty")

    let pos = 0
    const peek = () => tokens[pos]
    const isOp = (value: string) => peek()?.type === "op" && peek().value === value

    const toRad = (x: number) => (angle === "deg" ? (x * Math.PI) / 180 : x)
    const fromRad = (x: number) => (angle === "deg" ? (x * 180) / Math.PI : x)
    // sin(180°) must be 0, not 1.2e-16
    const clean = (x: number) => (Math.abs(x) < 1e-14 ? 0 : x)

    const callFunction = (name: string, x: number): number => {
        switch (name) {
            case "sin": return clean(Math.sin(toRad(x)))
            case "cos": return clean(Math.cos(toRad(x)))
            case "tan": {
                const r = toRad(x)
                if (Math.abs(Math.cos(r)) < 1e-14) throw new CalculatorError("domain")
                return clean(Math.tan(r))
            }
            case "asin": if (x < -1 || x > 1) throw new CalculatorError("domain"); return fromRad(Math.asin(x))
            case "acos": if (x < -1 || x > 1) throw new CalculatorError("domain"); return fromRad(Math.acos(x))
            case "atan": return fromRad(Math.atan(x))
            case "sinh": return Math.sinh(x)
            case "cosh": return Math.cosh(x)
            case "tanh": return Math.tanh(x)
            case "sqrt": if (x < 0) throw new CalculatorError("domain"); return Math.sqrt(x)
            case "cbrt": return Math.cbrt(x)
            case "ln": if (x <= 0) throw new CalculatorError("domain"); return Math.log(x)
            case "log": if (x <= 0) throw new CalculatorError("domain"); return Math.log10(x)
            case "exp": return Math.exp(x)
            case "abs": return Math.abs(x)
            default: throw new CalculatorError("syntax")
        }
    }

    const parseExpression = (): number => {
        let left = parseTerm()
        while (isOp("+") || isOp("-")) {
            const op = tokens[pos++].value
            const right = parseTerm()
            left = op === "+" ? left + right : left - right
        }
        return left
    }

    const startsOperand = () => {
        const token = peek()
        return !!token && (token.type === "num" || token.type === "id" || (token.type === "op" && token.value === "("))
    }

    const parseTerm = (): number => {
        let left = parseUnary()
        for (;;) {
            if (isOp("*") || isOp("/")) {
                const op = tokens[pos++].value
                const right = parseUnary()
                if (op === "/" && right === 0) throw new CalculatorError("divide_by_zero")
                left = op === "*" ? left * right : left / right
            } else if (startsOperand()) {
                left = left * parseUnary() // implicit multiplication
            } else {
                return left
            }
        }
    }

    const parseUnary = (): number => {
        if (isOp("-")) { pos++; return -parseUnary() }
        if (isOp("+")) { pos++; return parseUnary() }
        return parsePower()
    }

    const parsePower = (): number => {
        const base = parsePostfix()
        if (isOp("^")) {
            pos++
            const exponent = parseUnary() // right associative: 2^3^2 = 2^9
            if (base === 0 && exponent < 0) throw new CalculatorError("divide_by_zero")
            const result = Math.pow(base, exponent)
            if (Number.isNaN(result)) throw new CalculatorError("domain")
            return result
        }
        return base
    }

    const parsePostfix = (): number => {
        let value = parsePrimary()
        for (;;) {
            if (isOp("!")) { pos++; value = factorial(value) }
            else if (isOp("%")) { pos++; value = value / 100 }
            else return value
        }
    }

    const parsePrimary = (): number => {
        const token = tokens[pos++]
        if (!token) throw new CalculatorError("syntax")
        if (token.type === "num") return token.value
        if (token.type === "op" && token.value === "(") {
            const value = parseExpression()
            if (isOp(")")) pos++
            else if (pos < tokens.length) throw new CalculatorError("syntax")
            return value // a missing ")" at the end is accepted
        }
        if (token.type === "id") {
            if (token.value in CONSTANTS) return CONSTANTS[token.value]
            if ((FUNCTION_NAMES as readonly string[]).includes(token.value)) {
                if (!isOp("(")) throw new CalculatorError("syntax")
                pos++
                const arg = parseExpression()
                if (isOp(")")) pos++
                else if (pos < tokens.length) throw new CalculatorError("syntax")
                return callFunction(token.value, arg)
            }
        }
        throw new CalculatorError("syntax")
    }

    const value = parseExpression()
    if (pos < tokens.length) throw new CalculatorError("syntax") // e.g. an extra ")"
    if (Number.isNaN(value)) throw new CalculatorError("domain")
    if (!Number.isFinite(value)) throw new CalculatorError("overflow")
    return value
}

/** 12 significant digits (0.1+0.2 -> "0.3"), exponent form for very big or small numbers. */
export function formatResult(value: number): string {
    if (value === 0) return "0"
    const abs = Math.abs(value)
    if (abs >= 1e15 || abs < 1e-9) return Number(value.toPrecision(12)).toExponential().replace("+", "")
    return String(Number(value.toPrecision(12)))
}

/** Evaluates and formats in one step. */
export const calculate = (expression: string, angle: CalculatorAngleT = "deg"): string =>
    formatResult(evaluate(expression, angle))

/** Operators are typed as * and /, shown as × and ÷. */
export const prettify = (expression: string): string =>
    expression.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−").replace(/\bpi\b/g, "π").replace(/\bsqrt\b/g, "√")
