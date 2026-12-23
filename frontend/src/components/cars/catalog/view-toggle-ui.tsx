"use client"

import { useTranslation } from "react-i18next"
import { cn } from "@/shared/lib"
import { formatNumber } from "../lib/format-number"
import { CATALOG_VIEWS } from "../constants"
import { CARS } from "../lib/cars-data"
import { COMPANY_ENTRIES } from "../lib/company-list"
import { useCarsFiltersStore } from "../store/cars-filters-store"
import type { CatalogView } from "../types"

const TOTALS: Record<CatalogView, number> = { cars: CARS.length, companies: COMPANY_ENTRIES.length }

/** Switches the page between the list of cars and the list of companies. */
export function ViewToggle() {
    const { t, i18n } = useTranslation("cars")
    const view = useCarsFiltersStore((state) => state.view)
    const setView = useCarsFiltersStore((state) => state.setView)

    return (
        <div role="group" aria-label={t("view_label")} className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {CATALOG_VIEWS.map((id) => {
                const active = view === id
                return (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setView(id)}
                        className={cn(
                            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                            active ? "bg-card text-highlight shadow-sm" : "text-muted-foreground hover:text-foreground",
                        )}
                    >
                        {t(`view_${id}`)} <span className="font-normal">({formatNumber(TOTALS[id], i18n.language)})</span>
                    </button>
                )
            })}
        </div>
    )
}
