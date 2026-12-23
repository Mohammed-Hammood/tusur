"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiErrorWarningLine, RiFileCopyLine, RiRefreshLine } from "react-icons/ri"
import { Alert, AlertDescription, AlertTitle, Button, Skeleton } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { formatDate, formatDateTime } from "@/shared/lib/datetime"
import type { CurrencyConverterT } from "../hooks"
import { currencyName, formatCurrencyAmount, formatCurrencyNumber, formatCurrencyRate } from "../lib";

type Props = { converter: CurrencyConverterT }

/**
 * Numbers and codes always read left to right. The `dir` attribute alone is not enough here,
 * because the global style sets `direction: inherit` on every element.
 */
const LTR = "inline-block [direction:ltr] [unicode-bidi:isolate]"

/** The main card: the converted amount, the rate both ways and where/when the rates come from. */
export function CurrencyConverterResult({ converter: c }: Props) {
    const { t, i18n } = useTranslation("currency-converter")
    const [copied, setCopied] = useState(false)
    const { status, from, to, amount, result, rate } = c
    const lang = i18n.language

    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(id)
    }, [copied])

    const refreshButton = (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 px-2"
            onClick={c.refresh}
            disabled={c.isFetching}
            title={t("refresh_title")}
        >
            <RiRefreshLine aria-hidden className={cn(c.isFetching && "animate-spin")} />
            {t("refresh")}
        </Button>
    )

    if (status === "error" || status === "unavailable") {
        return (
            <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground" aria-live="polite">
                <Alert variant="destructive" className="bg-card text-card-foreground">
                    <RiErrorWarningLine aria-hidden className="size-4" />
                    <AlertTitle>{t(status === "error" ? "error_title" : "unavailable_title")}</AlertTitle>
                    <AlertDescription>{t(status === "error" ? "error_hint" : "unavailable_hint", { from, to })}</AlertDescription>
                </Alert>
                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={c.refresh} disabled={c.isFetching} className="gap-2">
                        <RiRefreshLine aria-hidden className={cn(c.isFetching && "animate-spin")} />
                        {t("retry")}
                    </Button>
                </div>
            </section>
        )
    }

    if (status === "loading" || result === null || rate === null) {
        return (
            <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground" aria-busy="true" aria-label={t("loading")}>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
            </section>
        )
    }

    const shownAmount = formatCurrencyAmount(amount, lang)
    const shownResult = formatCurrencyNumber(result, lang, c.decimals)
    const updated = c.updated
        // a date with a time ("…T…") shows both, a day alone shows the day
        ? (c.updated.includes("T") ? formatDateTime(c.updated, lang) : formatDate(c.updated, lang))
        : null

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(`${shownAmount} ${from} = ${shownResult} ${to}`)
            setCopied(true)
        } catch { /* the browser refused: nothing to do */ }
    }

    return (
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-highlight">{t("result_title")}</h2>
                <div className="flex items-center gap-1">
                    {refreshButton}
                    <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 px-2" onClick={copy}>
                        {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                        {t(copied ? "copied" : "copy")}
                    </Button>
                </div>
            </div>

            <div className="flex flex-col items-start gap-1">
                <span className="text-sm text-muted-foreground">
                    <span className={LTR}>{shownAmount} {from}</span> ({currencyName(from, lang)}) =
                </span>
                <span className={cn(LTR, "break-all text-3xl font-bold tabular-nums sm:text-4xl")}>
                    {shownResult} <span className="text-xl font-semibold text-highlight sm:text-2xl">{to}</span>
                </span>
                <span className="text-sm text-muted-foreground">{currencyName(to, lang)}</span>
            </div>

            <ul className="grid gap-1.5 sm:grid-cols-2">
                <li className="rounded-md border border-border bg-highlight/5 px-3 py-1.5 text-sm tabular-nums">
                    <span className={LTR}>1 {from} = {formatCurrencyRate(rate, lang)} {to}</span>
                </li>
                <li className="rounded-md border border-border bg-highlight/5 px-3 py-1.5 text-sm tabular-nums">
                    <span className={LTR}>1 {to} = {formatCurrencyRate(1 / rate, lang)} {from}</span>
                </li>
            </ul>

            <p className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                {updated && <span>{t("updated", { date: updated })}</span>}
                {c.source && <span>{t("source", { source: c.source })}</span>}
            </p>
            <p className="text-xs text-muted-foreground">{t("disclaimer")}</p>
        </section>
    )
}
