"use client"
import { useMemo, useRef, type KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"
import { RiCalculatorLine } from "react-icons/ri"
import { Button, Input } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { TSP_INFINITY, TSP_LETTERS } from "../constants"
import { isDiagonal, type TspT } from "@/components/tsp/hooks/useTsp"

type Props = { tsp: TspT }

// Written out in full so Tailwind can see every class: a letters column, then one column per city.
const GRID_COLUMNS: Record<number, string> = {
    3: "grid-cols-[2rem_repeat(3,minmax(3rem,1fr))]",
    4: "grid-cols-[2rem_repeat(4,minmax(3rem,1fr))]",
    5: "grid-cols-[2rem_repeat(5,minmax(3rem,1fr))]",
    6: "grid-cols-[2rem_repeat(6,minmax(3rem,1fr))]",
    7: "grid-cols-[2rem_repeat(7,minmax(3rem,1fr))]",
    8: "grid-cols-[2rem_repeat(8,minmax(3rem,1fr))]",
    9: "grid-cols-[2rem_repeat(9,minmax(3rem,1fr))]",
    10: "grid-cols-[2rem_repeat(10,minmax(3rem,1fr))]",
}

const ARROWS: Record<string, [number, number]> = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
}

/**
 * The cost matrix. Rows are the cities you leave, columns the cities you go to.
 * - the diagonal is locked (a city has no road to itself);
 * - cells with a wrong or empty value are marked after "Calculate";
 * - the roads of the best route are highlighted;
 * - the arrow keys move between cells; Enter calculates.
 */
export function TspMatrix({ tsp }: Props) {
    const { t } = useTranslation()
    const { size, values, problem, result } = tsp
    const grid = useRef<HTMLDivElement>(null)
    const letters = TSP_LETTERS.slice(0, size)

    const marked = useMemo(() => new Set([...problem.empty, ...problem.invalid]), [problem])

    /** "from-to" of every road of the best route. */
    const route = useMemo(() => {
        const roads = new Set<string>()
        const path = result?.final_path ?? []
        for (let i = 0; i < path.length - 1; i++) roads.add(`${path[i]}-${path[i + 1]}`)
        return roads
    }, [result])

    const focusCell = (row: number, col: number) => {
        const input = grid.current?.querySelector<HTMLInputElement>(`[data-cell="${row}-${col}"]`)
        input?.focus()
        input?.select()
    }

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
        const step = ARROWS[event.key]
        if (!step) return
        const input = event.currentTarget
        // Left/right only leave the cell when the caret is already at its edge.
        if (event.key === "ArrowLeft" && (input.selectionStart !== 0 || input.selectionEnd !== 0)) return
        if (event.key === "ArrowRight" && (input.selectionStart !== input.value.length || input.selectionEnd !== input.value.length)) return

        let r = row + step[0]
        let c = col + step[1]
        // Jump over the locked diagonal.
        while (r >= 0 && c >= 0 && r < size && c < size && r === c) { r += step[0]; c += step[1] }
        if (r < 0 || c < 0 || r >= size || c >= size) return
        event.preventDefault()
        focusCell(r, c)
    }

    return (
        <form
            onSubmit={e => { e.preventDefault(); tsp.calculate() }}
            className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground"
            noValidate
        >
            <div className="flex flex-col gap-0.5">
                <h2 className="text-lg font-semibold">{t("matrix_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("matrix_hint")}</p>
            </div>

            <div className="overflow-x-auto pb-1">
                <div ref={grid} dir="ltr" className={cn("grid items-center gap-1.5", GRID_COLUMNS[size])}>
                    <span aria-hidden />
                    {letters.map(letter => (
                        <span key={letter} aria-hidden className="text-center text-sm font-bold">{letter}</span>
                    ))}

                    {letters.map((from, row) => (
                        <div key={from} className="contents">
                            <span aria-hidden className="text-center text-sm font-bold">{from}</span>
                            {letters.map((to, col) => {
                                const index = row * size + col
                                if (isDiagonal(index, size)) {
                                    return (
                                        <div
                                            key={to}
                                            aria-hidden
                                            className="flex h-11 items-center justify-center rounded-md bg-muted text-muted-foreground"
                                        >
                                            —
                                        </div>
                                    )
                                }
                                const value = values[index]
                                const isMarked = marked.has(index)
                                return (
                                    <Input
                                        key={to}
                                        data-cell={`${row}-${col}`}
                                        value={value}
                                        inputMode="decimal"
                                        maxLength={8}
                                        placeholder="0"
                                        aria-label={t("cell_label", { from, to })}
                                        aria-invalid={isMarked || undefined}
                                        onChange={e => tsp.setCell(index, e.target.value)}
                                        onFocus={e => e.currentTarget.select()}
                                        onKeyDown={e => onKeyDown(e, row, col)}
                                        className={cn(
                                            "h-11 min-w-0 px-1 text-center tabular-nums",
                                            value === TSP_INFINITY && "text-muted-foreground",
                                            route.has(`${row}-${col}`) && "bg-highlight/10 font-semibold outline-highlight",
                                            isMarked && "bg-destructive/5 outline-destructive",
                                        )}
                                    />
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <p className="text-xs text-muted-foreground">{t("infinity_hint")}</p>

            {/* The settings panel has its own button; this one is for small screens, where the panel is far above. */}
            <Button type="submit" className="gap-2 min-[901px]:hidden">
                <RiCalculatorLine aria-hidden />
                {t("calculate")}
            </Button>
        </form>
    )
}
