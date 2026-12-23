"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiExternalLinkLine } from "react-icons/ri"
import { AppRoutes } from "@/shared/routes"
import { DEFAULT_CARS_FILTERS } from "../constants"
import { filtersToSearch } from "../lib/filters-url"
import { formatNumber } from "../lib/format-number"
import { PageSideCard } from "../side/page-side-card-ui"
import type { CarCompany } from "../types"
import { CompanyIcon } from "./company-icon-ui"

const LINK_CLASS = "inline-flex w-fit items-center gap-1 rounded-md text-sm text-highlight hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"

/** Title card of a company page: its mark, what it is and links to its website and to its models in the catalog. */
export function CompanyTitleCard({ company }: { company: CarCompany }) {
    const { t, i18n } = useTranslation("cars")
    // The catalog opens with this company chosen in its filters, so the visitor can narrow the models down further.
    const inCatalog = `${AppRoutes.cars}${filtersToSearch({ ...DEFAULT_CARS_FILTERS, companies: [company.id] })}`

    return (
        <PageSideCard
            title={company.name}
            icon={<CompanyIcon company={company.id} className="size-10 text-highlight" />}
            summary={t("company_summary", { company: company.name, country: t(`country_${company.country}`), year: formatNumber(company.founded, i18n.language) })}
        >
            <a href={company.website} target="_blank" rel="noopener noreferrer" aria-label={t("visit_website_label", { company: company.name })} className={LINK_CLASS}>
                {t("visit_website")}
                <RiExternalLinkLine className="size-3.5" aria-hidden />
            </a>
            <Link href={inCatalog} className={LINK_CLASS}>
                {t("company_in_catalog")}
            </Link>
        </PageSideCard>
    )
}
