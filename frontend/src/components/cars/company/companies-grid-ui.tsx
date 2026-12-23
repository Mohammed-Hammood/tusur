"use client"

import { RiSearchEyeLine } from "react-icons/ri"
import { useTranslation } from "react-i18next"
import { Card } from "@/components/shared/shadcn-ui"
import type { CompanyEntry } from "../lib/company-list"
import { CompanyCard } from "./company-card-ui"

export function CompaniesGrid({ companies }: { companies: readonly CompanyEntry[] }) {
    const { t } = useTranslation("cars")

    if (companies.length === 0) {
        return (
            <Card className="flex flex-col items-center gap-2 p-10 text-center">
                <RiSearchEyeLine className="size-8 text-highlight" aria-hidden="true" />
                <p className="font-semibold">{t("no_companies_title")}</p>
                <p className="text-sm text-muted-foreground">{t("no_results_hint")}</p>
            </Card>
        )
    }

    return (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {companies.map((entry) => (
                <li key={entry.company.id}>
                    <CompanyCard entry={entry} />
                </li>
            ))}
        </ul>
    )
}
