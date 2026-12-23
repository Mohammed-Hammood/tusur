"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiScalesLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { carsByIds, compareToSearch, MAX_COMPARE_CARS } from "../lib/compare"
import { formatNumber } from "../lib/format-number"
import { useCarsCompareStore } from "../store/cars-compare-store"

/** The cars chosen for comparison, with a link to the comparison. Nothing is shown until a car is chosen. */
export function CompareCard() {
    const { t, i18n } = useTranslation("cars")
    const ids = useCarsCompareStore((state) => state.ids)
    const remove = useCarsCompareStore((state) => state.remove)
    const clear = useCarsCompareStore((state) => state.clear)
    if (ids.length === 0) return null

    const title = t("compare_card_title")
    const ready = ids.length >= 2

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiScalesLine aria-hidden /> {title}</span>} label={title}>
            <p className="text-sm font-medium">{t("compare_card_count", { total: formatNumber(ids.length, i18n.language), max: formatNumber(MAX_COMPARE_CARS, i18n.language) })}</p>
            <ul className="flex flex-col gap-1.5">
                {carsByIds(ids).map((car) => (
                    <li key={car.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="min-w-0 truncate">{car.name}</span>
                        <button
                            type="button"
                            onClick={() => remove(car.id)}
                            aria-label={t("compare_remove_label", { name: car.name })}
                            // bg/text/width are explicit: the global `button` rule of globals.css paints every button grey and fit-content
                            className="w-fit shrink-0 rounded-sm bg-transparent p-1 text-inherit hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <RiCloseLine className="size-4" aria-hidden />
                        </button>
                    </li>
                ))}
            </ul>
            {!ready && <p className="text-sm text-muted-foreground">{t("compare_need_two")}</p>}
            <div className="flex flex-wrap gap-2">
                {ready ? (
                    <Button asChild className="gap-2">
                        <Link href={`${AppRoutes.cars_compare}${compareToSearch(ids)}`}>{t("compare_open")}</Link>
                    </Button>
                ) : (
                    <Button type="button" disabled>
                        {t("compare_open")}
                    </Button>
                )}
                <Button type="button" variant="outline" onClick={clear}>
                    {t("compare_clear")}
                </Button>
            </div>
        </CollapsibleSideCard>
    )
}
