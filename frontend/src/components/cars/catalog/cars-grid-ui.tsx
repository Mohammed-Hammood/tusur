"use client"

import { RiSearchEyeLine } from "react-icons/ri"
import { useTranslation } from "react-i18next"
import { Card } from "@/components/shared/shadcn-ui"
import { CarCard } from "../car-card/car-card-ui"
import type { Car } from "../types"

export function CarsGrid({ cars }: { cars: readonly Car[] }) {
    const { t } = useTranslation("cars")

    if (cars.length === 0) {
        return (
            <Card className="flex flex-col items-center gap-2 p-10 text-center">
                <RiSearchEyeLine className="size-8 text-highlight" aria-hidden="true" />
                <p className="font-semibold">{t("no_results_title")}</p>
                <p className="text-sm text-muted-foreground">{t("no_results_hint")}</p>
            </Card>
        )
    }

    return (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cars.map((car) => (
                <li key={car.id} className="[contain-intrinsic-size:auto_420px] [content-visibility:auto]">
                    <CarCard car={car} />
                </li>
            ))}
        </ul>
    )
}
