"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiFileCopyLine } from "react-icons/ri"
import { type CalculatorT } from "../hooks"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { cn, prettify } from "@/shared/lib";

type Props = Pick<CalculatorT, "expression" | "result" | "preview" | "error" | "angle" | "mode" | "hasMemory" | "memory">

/** Screen of the calculator: typed expression, big result (or live preview) and the error. */
export function CalculatorDisplay({ expression, result, preview, error, angle, mode, hasMemory, memory }: Props) {
    const { t } = useTranslation()
    const [copied, setCopied] = useState(false)

    const shown = error ? "" : (result ?? preview ?? (expression ? "" : "0"))
    const toCopy = result ?? preview ?? expression

    const copy = async () => {
        if (!toCopy) return
        try {
            await navigator.clipboard.writeText(toCopy)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
        } catch { /* clipboard is not available (http, old browser) */ }
    }

    return (
        <div className="flex flex-col gap-1 rounded-xl border border-solid border-border bg-muted/60 p-4 shadow-inner" aria-live="polite">
            <div className="flex min-h-6 items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                    {mode === "scientific" && (
                        <Badge variant="outline" className="font-mono text-[10px] uppercase">
                            {t(angle === "deg" ? "angle_degrees_short" : "angle_radians_short")}
                        </Badge>
                    )}
                    {hasMemory && (
                        <Badge variant="secondary" className="font-mono text-[10px]" title={`${t("memory_stored")}: ${memory}`}>M</Badge>
                    )}
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 bg-transparent"
                    onClick={copy}
                    disabled={!toCopy}
                    title={t(copied ? "copied" : "copy")}
                    aria-label={t(copied ? "copied" : "copy")}
                >
                    {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                </Button>
            </div>

            <div
                dir="ltr"
                className="min-h-7 overflow-x-auto whitespace-nowrap text-end font-mono text-lg text-muted-foreground"
                data-testid="calculator-expression"
            >
                {prettify(expression) || " "}
            </div>

            <div
                dir="ltr"
                className={cn(
                    "min-h-14 overflow-x-auto whitespace-nowrap text-end font-mono text-5xl font-semibold tabular-nums",
                    result === null && "text-foreground/70"
                )}
                data-testid="calculator-result"
            >
                {shown ? prettify(shown) : " "}
            </div>

            <p role="alert" className={cn("min-h-5 text-sm text-destructive", !error && "invisible")}>
                {error ? t(`error_${error}`) : " "}
            </p>
        </div>
    )
}
