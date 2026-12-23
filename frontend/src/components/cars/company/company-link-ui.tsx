"use client"

import { RiArrowRightLine } from "react-icons/ri"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { HIGHLIGHT_BADGE_CLASS } from "@/shared/constants/badges"
import { companyPath } from "../lib/paths"
import type { CarCompany } from "../types"
import { CompanyIcon } from "./company-icon-ui"

/** The company name on a car card: a badge that opens the company page. */
export function CompanyBadgeLink({ company }: { company: CarCompany }) {
    const { t, i18n } = useTranslation("cars")
    return (
        <Link
            href={companyPath(company.id)}
            aria-label={t("company_link_label", { company: company.name })}
            className="rounded-md hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
            <Badge variant="outline" className={HIGHLIGHT_BADGE_CLASS}>
                <CompanyIcon company={company.id} className="size-3.5" />
                {company.name}
            </Badge>
        </Link>
    )
}

/** A button that opens the company page, for the detail page of a car. */
export function CompanyPageButton({ company }: { company: CarCompany }) {
    const { t, i18n } = useTranslation("cars")
    return (
        <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href={companyPath(company.id)}>
                <CompanyIcon company={company.id} className="size-4" />
                {t("about_company", { company: company.name })}
                <RiArrowRightLine className="rtl:rotate-180" aria-hidden="true" />
            </Link>
        </Button>
    )
}
