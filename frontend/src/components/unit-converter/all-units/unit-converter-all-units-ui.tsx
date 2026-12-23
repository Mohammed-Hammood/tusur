"use client"
import { useTranslation } from "react-i18next"
import { cn } from "@/shared/lib";
import { categoryName, formatUnitNumber, unitName } from "../lib";
import type { UnitConverterT } from "../hooks"

type Props = { converter: UnitConverterT }

/** The same value in every other unit of the category. Click one to make it the "To" unit. */
export function UnitConverterAllUnits({ converter: c }: Props) {
    const { t, i18n } = useTranslation()
    if (!c.ready) return null
    const items = c.all.filter(item => item.unit.id !== c.from)

    return (
        <section className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground" aria-label={t("all_title")}>
            <div className="flex flex-col gap-0.5">
                <h2 className="text-sm font-medium">{t("all_title")}</h2>
                <p className="text-xs text-muted-foreground">{t("all_hint", { category: categoryName(t, c.category) })}</p>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {items.map(({ unit, value }) => {
                    const isActive = unit.id === c.to
                    const name = unitName(t, c.category, unit)
                    return (
                        <li key={unit.id} className="min-w-0">
                            <button
                                type="button"
                                onClick={() => c.setTo(unit.id)}
                                aria-pressed={isActive}
                                title={t("all_apply", { unit: name })}
                                className={cn(
                                    "flex w-full min-w-0 flex-col items-stretch gap-0.5 rounded-md border p-2 text-start transition-colors hover:border-highlight focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                    isActive && "border-highlight bg-highlight/5",
                                )}
                            >
                                <span className="flex w-full items-baseline justify-between gap-2">
                                    <span dir="ltr" className="shrink-0 text-sm font-semibold [direction:ltr] [unicode-bidi:isolate]">{unit.symbol}</span>
                                    <span className="min-w-0 truncate text-[11px] text-muted-foreground">{name}</span>
                                </span>
                                <span dir="ltr" className="w-full truncate text-start text-sm tabular-nums [direction:ltr] [unicode-bidi:isolate]">
                                    {value === null ? "—" : formatUnitNumber(value, i18n.language, c.decimals)}
                                </span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
