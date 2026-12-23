"use client"

import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { CAR_COMPANIES } from "../constants"
import { CARS } from "../lib/cars-data"
import type { Car } from "../types"

/** Returns the text that search covers for a car: name, model, year, company, body, engine, fuel, drivetrain, gearbox, segment and tags. */
export function useCarSearchText(): (car: Car) => string {
    const { t } = useTranslation("cars")

    return useMemo(() => {
        const index = new Map<string, string>()
        for (const car of CARS) {
            index.set(
                car.id,
                [
                    car.name,
                    car.model,
                    String(car.year),
                    CAR_COMPANIES.find((company) => company.id === car.company)?.name ?? "",
                    t(`body_${car.body}`),
                    t(`layout_${car.engine.layout}`),
                    car.engine.cc > 0 ? `${car.engine.cc} cc` : "",
                    t(`fuel_${car.fuel}`),
                    t(`drive_${car.drivetrain}`),
                    t(`gearbox_${car.transmission}`),
                    t(`segment_${car.segment}`),
                    ...(car.tags ?? []).map((tag) => t(`tag_${tag}`)),
                ].join(" "),
            )
        }
        return (car: Car) => index.get(car.id) ?? car.name
    }, [t])
}
