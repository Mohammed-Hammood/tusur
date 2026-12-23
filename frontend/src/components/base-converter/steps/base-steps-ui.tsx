"use client"
import { useTranslation } from "react-i18next"
import {
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { useBaseConverterStore } from "../store"
import {
    MAX_BASE,
    MIN_BASE,
    MAX_STEP_LINES,
    ZERO,
    baseName,
    divisionSteps,
    formatNumber,
    multiplicationSteps,
    placeValueTerms,
    subscript,
    superscript,
} from "../lib"
import type { BaseConverterT } from "../hooks"

type Props = { converter: BaseConverterT }

/** Fraction digits shown as multiplications. */
const FRACTION_STEPS = 12
const ALL_BASES = Array.from({ length: MAX_BASE - MIN_BASE + 1 }, (_, i) => i + MIN_BASE)

/** Formulas are always left to right, also on Arabic and Persian pages. */
const Formula = ({ children }: { children: React.ReactNode }) => (
    <div dir="ltr" className="overflow-x-auto rounded-md bg-muted/40 p-2 font-mono text-sm leading-relaxed [direction:ltr]">{children}</div>
)

/** Translated words inside a formula: the page's own font (a monospace font spaces Arabic and Persian letters apart). */
const Words = ({ children }: { children: React.ReactNode }) => <span dir="auto" className="font-sans [unicode-bidi:isolate]">{children}</span>

/** How the number gets from the base it was typed in to another base, step by step. */
export function BaseSteps({ converter: c }: Props) {
    const { t } = useTranslation()
    const from = c.base
    const to = c.stepsTarget
    const setTo = (value: string) => useBaseConverterStore.getState().set({ stepsTo: Number(value) })

    const header = (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-0.5">
                <h2 className="text-sm font-medium">{t("steps_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("steps_hint", { from, name: baseName(t, from) })}</p>
            </div>
            <div className="flex flex-col gap-1 sm:w-56">
                <Label htmlFor="steps-to" className="text-xs">{t("steps_to")}</Label>
                <Select value={String(to)} onValueChange={setTo}>
                    <SelectTrigger id="steps-to" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-[min(24rem,var(--radix-select-content-available-height))]">
                        {ALL_BASES.filter(b => b !== from).map(b => (
                            <SelectItem key={b} value={String(b)}>{t("base_n", { n: b })} · {baseName(t, b)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )

    if (!c.parsed.ok) {
        return (
            <section className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-label={t("steps_title")}>
                {header}
                <p className="text-sm text-muted-foreground">{t("steps_none")}</p>
            </section>
        )
    }

    const value = c.parsed.value
    const precision = c.precision
    const decimal = formatNumber({ ...value, negative: false }, 10, { precision })
    const decimalText = decimal.cut ? `${decimal.text}…` : decimal.text
    const result = formatNumber({ ...value, negative: false }, to, { precision, lowercase: c.lowercase })
    const resultText = result.cut ? `${result.text}…` : result.text
    const typed = c.value.replace(/^[\s+-]+/, "").replace(/\s/g, "") || "0"
    const terms = from === 10 ? null : placeValueTerms(typed, from, precision)
    const divisions = to === 10 ? null : divisionSteps(value.whole, to)
    const multiplications = to === 10 || value.num === ZERO ? [] : multiplicationSteps(value.num, value.den, to, FRACTION_STEPS, precision)
    let step = 0

    return (
        <section className="flex flex-col gap-4 rounded-sm bg-card p-3 text-card-foreground" aria-label={t("steps_title")}>
            {header}

            {value.negative && <p className="text-xs text-muted-foreground">{t("steps_negative")}</p>}

            {from !== 10 && (
                <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold">{t("steps_part", { n: ++step })}: {t("steps_to_decimal", { from })}</h3>
                    <p className="text-sm">{t("steps_to_decimal_hint", { from })}</p>
                    {terms ? (
                        <Formula>
                            {terms.map((term, i) => (
                                <div key={i}>
                                    {term.digit}{term.digitValue >= 10 ? ` (${term.digitValue})` : ""} × {from}{superscript(term.power)} = {term.value}
                                </div>
                            ))}
                            <div className="mt-1 border-t pt-1 font-semibold">
                                {typed.toUpperCase()}{subscript(from)} = {terms.map(term => term.value).join(" + ")} = {decimalText}{subscript(10)}
                            </div>
                        </Formula>
                    ) : (
                        <p className="text-sm text-muted-foreground">{t("steps_too_long")}</p>
                    )}
                </div>
            )}

            {to !== 10 && (
                <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold">{t("steps_part", { n: ++step })}: {t("steps_from_decimal", { to })}</h3>
                    <p className="text-sm">{t("steps_division_hint", { to })}</p>
                    {divisions ? (
                        <Formula>
                            {divisions.map((line, i) => (
                                <div key={i}>
                                    {line.dividend} ÷ {to} = {line.quotient}, <Words>{t("steps_remainder")}</Words> {line.remainder}{line.remainder >= 10 ? ` → ${line.digit}` : ""}
                                </div>
                            ))}
                            <div className="mt-1 border-t pt-1 font-semibold">
                                <Words>{t("steps_read_up")}:</Words> {[...divisions].reverse().map(line => line.digit).join("")}
                            </div>
                        </Formula>
                    ) : (
                        <p className="text-sm text-muted-foreground">{t("steps_too_many", { max: MAX_STEP_LINES })}</p>
                    )}

                    {multiplications.length > 0 && <>
                        <p className="text-sm">{t("steps_fraction_hint", { to })}</p>
                        <Formula>
                            {multiplications.map((line, i) => (
                                <div key={i}>{line.fraction} × {to} = {line.product} → {line.digit}</div>
                            ))}
                            <div className="mt-1 border-t pt-1 font-semibold">
                                <Words>{t("steps_read_down")}:</Words> 0.{multiplications.map(line => line.digit).join("")}{multiplications.length >= FRACTION_STEPS && result.cut ? "…" : ""}
                            </div>
                        </Formula>
                    </>}
                </div>
            )}

            <div className="flex flex-col gap-1 rounded-md border border-highlight bg-highlight/5 p-2.5">
                <span className="text-xs text-muted-foreground">{t("steps_result")}</span>
                <span dir="ltr" className="break-all font-mono text-base font-semibold [direction:ltr]">
                    {value.negative ? "-" : ""}{typed.toUpperCase()}{subscript(from)} = {value.negative ? "-" : ""}{resultText}{subscript(to)}
                </span>
                {result.cut && <span className="text-xs text-muted-foreground">{t("cut_hint", { n: precision })}</span>}
            </div>
        </section>
    )
}

