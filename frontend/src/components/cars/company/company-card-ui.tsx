"use client"

import { RiExternalLinkLine } from "react-icons/ri"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/shared/shadcn-ui"
import { formatNumber } from "../lib/format-number"
import type { CompanyEntry } from "../lib/company-list"
import { companyPath } from "../lib/paths"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { CardShare } from "../share/card-share-ui"
import { CompanyIcon } from "./company-icon-ui"
import { CountryFlag } from "./country-flag-ui"

/** One company in the list: its mark, the main facts and links to its page and website. */
export function CompanyCard({ entry }: { entry: CompanyEntry }) {
    const { t, i18n } = useTranslation("cars")
    const { company, models, years } = entry
    const n = (value: number) => formatNumber(value, i18n.language)
    const page = companyPath(company.id)

    /** The shared image: what the company is, its main figures, and its name and country. */
    const imageContent = (pagePath: string): ShareImageContentT => ({
        brand: `${t("cars_app_title", { ns: "apps" })} · ${t("site_title", { ns: "common" })}`,
        main: {
            text: t("company_summary", { company: company.name, country: t(`country_${company.country}`), year: n(company.founded) }),
            language: i18n.language,
        },
        secondary: { text: rows.map((row) => `${row.label}: ${row.value}`).join("\n"), language: i18n.language },
        interfaceRtl: i18n.dir() === "rtl",
        source: [company.name, t(`country_${company.country}`)].join(" · "),
        link: `${window.location.host}${pagePath}`,
    })

    const rows = [
        { label: t("founded_label"), value: n(company.founded) },
        { label: t("headquarters_label"), value: t(`hq_${company.id}`) },
        { label: t("company_models_in_catalog"), value: n(models) },
        ...(years.min !== null && years.max !== null
            ? [{ label: t("models_span_label"), value: t("production_value", { from: n(years.min), to: n(years.max) }) }]
            : []),
    ]

    return (
        <Card className="flex h-full flex-col">
            <CardHeader className="gap-3">
                <Link
                    href={page}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="flex h-36 items-center justify-center rounded-lg bg-muted px-6 text-highlight transition-colors hover:bg-muted/70"
                >
                    <CompanyIcon company={company.id} className="h-16 w-auto max-w-[60%]" />
                </Link>
                <div className="min-w-0">
                    <CardTitle>
                        <Link href={page} className="hover:underline">
                            {company.name}
                        </Link>
                    </CardTitle>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="gap-1.5">
                            <CountryFlag country={company.country} />
                            {t(`country_${company.country}`)}
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3 text-sm">
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                    {rows.map((row) => (
                        <div key={row.label} className="col-span-2 grid grid-cols-subgrid">
                            <dt className="font-semibold text-highlight">{row.label}</dt>
                            <dd className="text-start">{row.value}</dd>
                        </div>
                    ))}
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                    <Link href={page} aria-label={t("company_link_label", { company: company.name })} className="text-highlight hover:underline">
                        {t("view_models")}
                    </Link>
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
                    <div className="ms-auto flex items-center gap-1">
                        <CardShare title={company.name} path={companyPath(company.id)} fileName={`car-company-${company.id}`} imageContent={imageContent} />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
