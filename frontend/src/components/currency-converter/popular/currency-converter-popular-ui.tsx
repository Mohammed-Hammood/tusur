"use client"
import { useTranslation } from "react-i18next"
import { cn } from "@/shared/lib";
import { currencyName, formatCurrencyNumber } from "../lib";
import type { CurrencyConverterT } from "../hooks"

type Props = { converter: CurrencyConverterT }

/** The same amount in the popular currencies. Click one to make it the "To" currency. */
export function CurrencyConverterPopular({ converter: c }: Props) {
    const { t, i18n } = useTranslation("currency-converter")
    if (c.status !== "ready" || c.popular.length === 0) return null

    return (
        <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground" aria-label={t("popular_title")}>
            <div className="flex flex-col gap-0.5">
                <h2 className="font-semibold">{t("popular_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("popular_hint", { from: c.from })}</p>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {c.popular.map(item => {
                    const isActive = item.code === c.to
                    return (
                        <li key={item.code} className="min-w-0">
                            <button
                                type="button"
                                onClick={() => c.setTo(item.code)}
                                aria-pressed={isActive}
                                title={t("popular_apply", { code: item.code })}
                                className={cn(
                                    "flex w-full min-w-0 flex-col items-stretch gap-0.5 rounded-md border border-border p-2 text-start transition-colors hover:border-highlight focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                    isActive && "border-highlight bg-highlight/10",
                                )}
                            >
                                <span className="flex w-full items-baseline justify-between gap-2">
                                    <span className={cn("text-sm font-semibold", isActive && "text-highlight")}>{item.code}</span>
                                    <span className="min-w-0 truncate text-[11px] text-muted-foreground">{currencyName(item.code, i18n.language)}</span>
                                </span>
                                <span dir="ltr" className="w-full truncate text-start text-sm tabular-nums [direction:ltr] [unicode-bidi:isolate]">
                                    {formatCurrencyNumber(item.value ?? 0, i18n.language, c.decimals)}
                                </span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
