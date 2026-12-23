"use client"

import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { COMPANY_ENTRIES, companyCountryCounts, filterCompanies } from "../lib/company-list"
import type { CarCompany } from "../types"
import { useCarsFilters } from "./use-cars-filters"

/** The companies that match the current filters, and how many each country would show. */
export function useFilteredCompanies() {
    const filters = useCarsFilters()
    const { t } = useTranslation("cars")
    const { search, countries, founded, companySort } = filters

    return useMemo(() => {
        // Search covers the name, country, headquarters and founding year.
        const searchText = (company: CarCompany) => [company.name, t(`country_${company.country}`), t(`hq_${company.id}`), String(company.founded)].join(" ")
        const current = { search, countries, founded, companySort }
        return {
            companies: filterCompanies(COMPANY_ENTRIES, current, searchText),
            countryCounts: companyCountryCounts(COMPANY_ENTRIES, current, searchText),
        }
    }, [t, search, countries, founded, companySort])
}
