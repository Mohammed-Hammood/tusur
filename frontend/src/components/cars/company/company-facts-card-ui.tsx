"use client"

import Link from "next/link"
import { useTranslation } from "react-i18next"
import { SideCard } from "@/components/shared/side-card"
import { formatNumber } from "../lib/format-number"
import { carPath } from "../lib/paths"
import { formatList } from "../lib/format-list"
import type { CompanyFacts } from "../lib/company-facts"
import type { Car, CarCompany } from "../types"

type Row = { label: string; value: React.ReactNode }

/** The company's own facts and what stands out among its models. Figures that no model has are left out. */
export function CompanyFactsCard({ company, facts }: { company: CarCompany; facts: CompanyFacts }) {
    const { t, i18n } = useTranslation("cars")
    const locale = i18n.language
    const n = (value: number) => formatNumber(value, locale)
    const money = (value: number) => formatNumber(value, locale, true)

    /** A model as a link, with the figure that made it stand out. */
    const model = (car: Car | null, detail: (car: Car) => string): React.ReactNode =>
        car && (
            <>
                <Link
                    href={carPath(car.id)}
                    className="rounded-sm text-highlight hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {car.name}
                </Link>{" "}
                <span className="text-muted-foreground">{`(${detail(car)})`}</span>
            </>
        )

    const { years, hp, price } = facts
    const rows: Row[] = [
        { label: t("founded_label"), value: n(company.founded) },
        { label: t("country_label"), value: t(`country_${company.country}`) },
        { label: t("headquarters_label"), value: t(`hq_${company.id}`) },
    ]
    if (years.min !== null && years.max !== null)
        rows.push({ label: t("models_span_label"), value: t("production_value", { from: n(years.min), to: n(years.max) }) })
    if (hp.min !== null && hp.max !== null) rows.push({ label: t("power_span_label"), value: t("power_span_value", { from: n(hp.min), to: n(hp.max) }) })
    if (price.min !== null && price.max !== null)
        rows.push({ label: t("price_span_label"), value: t("price_span_value", { from: money(price.min), to: money(price.max) }) })
    if (facts.bodies.length > 0)
        rows.push({
            label: t("company_bodies_label"),
            value: formatList(
                facts.bodies.map((body) => t(`body_${body}`)),
                locale,
            ),
        })
    if (facts.fuels.length > 0)
        rows.push({
            label: t("company_fuels_label"),
            value: formatList(
                facts.fuels.map((fuel) => t(`fuel_${fuel}`)),
                locale,
            ),
        })

    const highlights: Row[] = [
        { label: t("highlight_oldest"), value: model(facts.oldest, (car) => n(car.year)) },
        { label: t("highlight_newest"), value: model(facts.newest, (car) => n(car.year)) },
        { label: t("highlight_most_powerful"), value: model(facts.mostPowerful, (car) => t("power_value", { hp: n(car.hp) })) },
        { label: t("highlight_fastest"), value: model(facts.fastest, (car) => t("top_speed_value", { value: n(car.topSpeedKmh ?? 0) })) },
        { label: t("highlight_quickest"), value: model(facts.quickest, (car) => t("acceleration_value", { value: n(car.zeroTo100 ?? 0) })) },
    ].filter((row) => row.value)

    return (
        <SideCard>
            <h2 className="text-base font-semibold">
                {t("company_facts_title")}
            </h2>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
                {[...rows, ...highlights].map((row) => (
                    <div key={row.label} className="col-span-2 grid grid-cols-subgrid">
                        <dt className="font-semibold text-highlight">{row.label}</dt>
                        <dd className="text-start">{row.value}</dd>
                    </div>
                ))}
            </dl>
        </SideCard>
    )
}
