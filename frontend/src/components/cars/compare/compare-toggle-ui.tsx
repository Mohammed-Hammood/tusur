"use client"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiScalesLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { MAX_COMPARE_CARS } from "../lib/compare"
import { useCarsCompareStore } from "../store/cars-compare-store"
import type { Car } from "../types"

/** The Compare button of a car card: adds the car to the comparison, or takes it out. */
export function CompareToggle({ car }: { car: Car }) {
    const { t, i18n } = useTranslation("cars")
    const chosen = useCarsCompareStore((state) => state.ids.includes(car.id))
    const full = useCarsCompareStore((state) => state.ids.length >= MAX_COMPARE_CARS)
    const toggle = useCarsCompareStore((state) => state.toggle)
    const blocked = full && !chosen

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={chosen}
            disabled={blocked}
            title={blocked ? t("compare_full", { max: MAX_COMPARE_CARS }) : undefined}
            aria-label={t(chosen ? "compare_remove_label" : "compare_add_label", { name: car.name })}
            onClick={() => toggle(car.id)}
            className={chosen ? "gap-1.5 border-highlight bg-highlight/10 text-highlight hover:bg-highlight/20" : "gap-1.5"}
            dir={i18n.dir()}
        >
            {chosen ? <RiCheckLine className="size-4" aria-hidden /> : <RiScalesLine className="size-4" aria-hidden />}
            {t(chosen ? "compare_added" : "compare_add")}
        </Button>
    )
}
