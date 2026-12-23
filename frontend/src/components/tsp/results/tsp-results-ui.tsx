"use client"
import { Fragment, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiCheckLine, RiErrorWarningLine, RiFileCopyLine, RiRouteLine } from "react-icons/ri"
import { Alert, AlertDescription, AlertTitle, Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { TSP_INFINITY, TSP_LETTERS } from "../constants"
import type { TspT } from "../hooks"

type Props = { tsp: TspT }

/** What the page shows under the matrix: a hint, the problems of the matrix, "no route", or the best route. */
export function TspResults({ tsp }: Props) {
    const { t } = useTranslation()
    const { status, result, problem, size, values } = tsp
    const [copied, setCopied] = useState(false)
    const root = useRef<HTMLDivElement>(null)

    // On small screens the result is below the screen after the button in the side settings was pressed.
    useEffect(() => {
        if (status !== "idle") root.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    }, [status, result])

    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(id)
    }, [copied])

    if (status === "idle") {
        return (
            <div className="flex flex-col items-center gap-1 rounded-sm border border-dashed bg-card p-6 text-center text-card-foreground">
                <RiRouteLine aria-hidden className="size-6 opacity-40" />
                <p className="font-medium">{t("empty_title")}</p>
                <p className="text-sm text-muted-foreground">{t("empty_hint")}</p>
            </div>
        )
    }

    if (status === "invalid") {
        return (
            <div ref={root}>
                <Alert variant="destructive" className="bg-card text-card-foreground">
                    <RiErrorWarningLine aria-hidden className="size-4" />
                    <AlertTitle>{t("error_title")}</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc ps-4">
                            {problem.empty.length > 0 && <li>{t("error_empty", { count: problem.empty.length })}</li>}
                            {problem.invalid.length > 0 && <li>{t("error_invalid", { count: problem.invalid.length })}</li>}
                            <li>{t("error_rule")}</li>
                        </ul>
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    if (status === "no_route" || !result) {
        return (
            <div ref={root}>
                <Alert variant="destructive" className="bg-card text-card-foreground">
                    <RiErrorWarningLine aria-hidden className="size-4" />
                    <AlertTitle>{t("no_route_title")}</AlertTitle>
                    <AlertDescription>{t("no_route_hint")}</AlertDescription>
                </Alert>
            </div>
        )
    }

    const names = result.final_path.map(city => TSP_LETTERS[city])
    const legs = result.final_path.slice(0, -1).map((from, i) => {
        const to = result.final_path[i + 1]
        const raw = values[from * size + to]
        return { from: TSP_LETTERS[from], to: TSP_LETTERS[to], cost: raw === TSP_INFINITY ? "∞" : raw }
    })

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(`${names.join(" → ")} (${t("minimum_cost")}: ${result.minimum_cost})`)
            setCopied(true)
        } catch { /* the browser refused: nothing to do */ }
    }

    return (
        <section ref={root} className="flex flex-col gap-4 rounded-sm bg-card p-3 text-card-foreground" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{t("results_title")}</h2>
                <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 px-2" onClick={copy}>
                    {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                    {t(copied ? "copied" : "copy")}
                </Button>
            </div>

            <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">{t("minimum_cost")}</span>
                <span className="text-3xl font-bold tabular-nums">{result.minimum_cost}</span>
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">{t("final_path")}</span>
                <ol dir="ltr" className="flex flex-wrap items-center gap-1.5">
                    {names.map((name, i) => (
                        <Fragment key={i}>
                            {i > 0 && <RiArrowRightLine aria-hidden className="opacity-40" />}
                            <li
                                className={cn(
                                    "flex size-9 items-center justify-center rounded-full border text-sm font-bold",
                                    (i === 0 || i === names.length - 1) && "border-highlight bg-highlight text-white",
                                )}
                            >
                                {name}
                            </li>
                        </Fragment>
                    ))}
                </ol>
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted-foreground">{t("legs_title")}</span>
                <ul dir="ltr" className="grid gap-1.5 sm:grid-cols-2">
                    {legs.map((leg, i) => (
                        <li key={i} className="flex items-center justify-between gap-2 rounded-md bg-muted px-3 py-1.5 text-sm text-foreground">
                            <span className="flex items-center gap-1.5 font-medium">
                                {leg.from} <RiArrowRightLine aria-hidden className="opacity-50" /> {leg.to}
                            </span>
                            <span className="tabular-nums">{leg.cost}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {(result.explored !== undefined || result.ms !== undefined) && (
                <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                    {result.explored !== undefined && <span>{t("explored", { count: result.explored })}</span>}
                    {result.ms !== undefined && <span>{t("time_ms", { ms: result.ms })}</span>}
                </p>
            )}
        </section>
    )
}
