"use client"

import { RiExternalLinkLine } from "react-icons/ri"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/shared/shadcn-ui"
import { CountryFlag } from "../company/country-flag-ui"
import { CompanyBadgeLink } from "../company/company-link-ui"
import { CAR_COMPANIES } from "../constants"
import type { Car } from "../types"
import { CardShare } from "../share/card-share-ui"
import { CompareToggle } from "../compare/compare-toggle-ui"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { CarImage } from "./car-image-ui"
import { formatNumber } from "../lib/format-number"
import { carPath } from "../lib/paths"
import { getSpecRows } from "./car-specs"

/**
 * One car. In the list it shows the main facts; with `detailed` (the detail page) all of them.
 * `showCompany` is false on the page of the company itself, where its name, country and website would only repeat.
 */
export function CarCard({ car, detailed = false, showCompany = true }: { car: Car; detailed?: boolean; showCompany?: boolean }) {
    const { t, i18n } = useTranslation("cars")
    const company = CAR_COMPANIES.find((item) => item.id === car.company)
    const features = getSpecRows(car, t, i18n.language, detailed)

    /** The shared image: what the car is, its main figures, and its name, company and year. */
    const imageContent = (pagePath: string): ShareImageContentT => ({
        brand: `${t("cars_app_title", { ns: "apps" })} · ${t("site_title", { ns: "common" })}`,
        main: {
            text: company
                ? t("car_summary", {
                      name: car.name,
                      body: t(`body_${car.body}`).toLowerCase(),
                      company: company.name,
                      country: t(`country_${company.country}`),
                      year: formatNumber(car.year, i18n.language),
                  })
                : car.name,
            language: i18n.language,
        },
        secondary: { text: getSpecRows(car, t, i18n.language, false).map((row) => `${row.label}: ${row.value}`).join("\n"), language: i18n.language },
        interfaceRtl: i18n.dir() === "rtl",
        source: [car.name, company?.name, formatNumber(car.year, i18n.language)].filter(Boolean).join(" · "),
        link: `${window.location.host}${pagePath}`,
    })

    return (
        <Card className="flex h-full flex-col">
            <CardHeader className="gap-3">
                <CarImage body={car.body} image={car.image} alt={car.name} credit={car.imageCredit} license={car.imageLicense} />
                <div className="min-w-0">
                    <CardTitle>
                        <Link href={carPath(car.id)} className="hover:underline">
                            {car.name}
                        </Link>
                    </CardTitle>
                    {company && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {showCompany && (
                                <>
                                    <CompanyBadgeLink company={company} />
                                    <Badge variant="outline" className="gap-1.5">
                                        <CountryFlag country={company.country} />
                                        {t(`country_${company.country}`)}
                                    </Badge>
                                </>
                            )}
                            {(car.tags ?? []).map((tag) => (
                                <Badge key={tag} variant="outline">
                                    {t(`tag_${tag}`)}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3 text-sm">
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                    {features.map((feature) => (
                        <div key={feature.label} className="col-span-2 grid grid-cols-subgrid">
                            <dt className="font-semibold text-highlight">{feature.label}</dt>
                            <dd className="text-start">{feature.value}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                    {company && showCompany && (
                        <a
                            href={company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("visit_website_label", { company: company.name })}
                            className="inline-flex w-fit items-center gap-1 text-highlight hover:underline"
                        >
                            {t("visit_website")}
                            <RiExternalLinkLine className="size-3.5" aria-hidden="true" />
                        </a>
                    )}
                    {detailed && car.source && (
                        <a
                            href={car.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("source_label_aria", { name: car.name })}
                            className="inline-flex w-fit items-center gap-1 text-highlight hover:underline"
                        >
                            {t("source_label")}
                            <RiExternalLinkLine className="size-3.5" aria-hidden="true" />
                        </a>
                    )}
                    <div className="ms-auto flex items-center gap-1">
                        <CompareToggle car={car} />
                        <CardShare title={car.name} path={carPath(car.id)} fileName={`car-${car.id}`} imageContent={imageContent} />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
