"use client"
import Link from "next/link"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiStarFill } from "react-icons/ri"
import { cn } from "@/shared/lib"
import { bestCarIds, getCompareRows, visibleRows } from "../lib/compare"
import { carPath } from "../lib/paths"
import { useCarsCompareStore } from "../store/cars-compare-store"
import type { Car } from "../types"

/** The chosen cars side by side: one column a car, one row a figure; the best value of a row is marked. */
export function CompareTable({ cars }: { cars: readonly Car[] }) {
    const { t, i18n } = useTranslation("cars")
    const remove = useCarsCompareStore((state) => state.remove)
    const rows = useMemo(() => visibleRows(getCompareRows(t, i18n.language), cars), [t, i18n.language, cars])

    return (
        <div className="overflow-x-auto rounded-lg border border-border bg-card text-card-foreground">
            <table className="w-full min-w-[30rem] border-collapse text-sm">
                <caption className="sr-only">{t("compare_table_caption")}</caption>
                <thead>
                    <tr className="border-b border-border">
                        <td className="sticky start-0 bg-card p-3" />
                        {cars.map((car) => (
                            <th key={car.id} scope="col" className="p-3 text-start align-top">
                                <div className="flex items-start justify-between gap-2">
                                    <Link href={carPath(car.id)} className="text-base font-semibold hover:text-highlight hover:underline">
                                        {car.name}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => remove(car.id)}
                                        aria-label={t("compare_remove_label", { name: car.name })}
                                        className="w-fit shrink-0 rounded-sm bg-transparent p-1 text-inherit hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <RiCloseLine className="size-4" aria-hidden />
                                    </button>
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => {
                        const best = bestCarIds(row, cars)
                        return (
                            <tr key={row.id} className="border-b border-border last:border-b-0">
                                {/* stays in view while the cars scroll sideways on a narrow screen */}
                                <th scope="row" className="sticky start-0 bg-card p-3 text-start font-semibold text-highlight">
                                    {row.label}
                                </th>
                                {cars.map((car) => {
                                    const isBest = best.has(car.id)
                                    return (
                                        <td key={car.id} className={cn("p-3 text-start", isBest && "bg-highlight/10 font-semibold text-highlight")}>
                                            <span className="inline-flex items-center gap-1.5">
                                                {isBest && <RiStarFill className="size-3.5 shrink-0" aria-label={t("compare_best")} role="img" />}
                                                {row.text(car) ?? "—"}
                                            </span>
                                        </td>
                                    )
                                })}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
