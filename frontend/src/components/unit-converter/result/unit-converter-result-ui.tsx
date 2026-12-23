"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiFileCopyLine, RiInformationLine } from "react-icons/ri"
import { Button, Skeleton } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { findUnit, formatUnitNumber, formatUnitValue, LTR, unitName } from "../lib";
import type { UnitConverterT } from "../hooks"

type Props = { converter: UnitConverterT }

/** The main card: the converted value, the factor both ways (or a note when there is no single factor). */
export function UnitConverterResult({ converter: c }: Props) {
    const { t, i18n } = useTranslation()
    const [copied, setCopied] = useState(false)
    const lang = i18n.language

    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(id)
    }, [copied])

    const from = findUnit(c.category, c.from)
    const to = findUnit(c.category, c.to)

    // Before the saved settings are read, show the shape of the card (no jump, no wrong numbers).
    if (!c.ready || !from || !to) {
        return (
            <section className="flex flex-col gap-4 rounded-sm bg-card p-3 text-card-foreground" aria-busy="true">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
            </section>
        )
    }

    const shownValue = formatUnitValue(c.value, lang)
    const shownResult = c.result === null ? "—" : formatUnitNumber(c.result, lang, c.decimals)

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(`${shownValue} ${from.symbol} = ${shownResult} ${to.symbol}`)
            setCopied(true)
        } catch { /* the browser refused: nothing to do */ }
    }

    return (
        <section className="flex flex-col gap-4 rounded-sm bg-card p-3 text-card-foreground" aria-live="polite">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{t("result_title")}</h2>
                <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 px-2" onClick={copy} disabled={c.result === null}>
                    {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                    {t(copied ? "copied" : "copy")}
                </Button>
            </div>

            <div className="flex flex-col items-start gap-1">
                <span className="text-sm text-muted-foreground">
                    <span className={LTR}>{shownValue} {from.symbol}</span> ({unitName(t, c.category, from)}) =
                </span>
                <span className={cn(LTR, "break-all text-3xl font-bold tabular-nums sm:text-4xl")}>
                    {shownResult} <span className="text-xl font-semibold text-highlight sm:text-2xl">{to.symbol}</span>
                </span>
                <span className="text-sm text-muted-foreground">{unitName(t, c.category, to)}</span>
            </div>

            {c.rate !== null ? (
                <ul className="grid gap-1.5 sm:grid-cols-2">
                    <li className="rounded-md bg-muted px-3 py-1.5 text-sm tabular-nums text-foreground">
                        <span className={LTR}>1 {from.symbol} = {formatUnitNumber(c.rate, lang)} {to.symbol}</span>
                    </li>
                    <li className="rounded-md bg-muted px-3 py-1.5 text-sm tabular-nums text-foreground">
                        <span className={LTR}>1 {to.symbol} = {formatUnitNumber(1 / c.rate, lang)} {from.symbol}</span>
                    </li>
                </ul>
            ) : (
                <p className="flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-sm text-foreground">
                    <RiInformationLine aria-hidden className="mt-0.5 shrink-0" />
                    {t(c.category === "temperature" ? "nonlinear_temperature" : "nonlinear_fuel")}
                </p>
            )}

            <p className="text-xs text-muted-foreground">{t("offline_note")}</p>
        </section>
    )
}
