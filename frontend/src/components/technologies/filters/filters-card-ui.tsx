"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiRoadMapLine, RiScales3Line, RiSearchLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import {
    LANGUAGE_EXECUTIONS,
    LANGUAGE_TYPINGS,
    MAX_SEARCH_LENGTH,
    REPOSITORY_PLATFORM_NAMES,
    TECHNOLOGY_CATEGORIES,
    TECHNOLOGY_COUNTRIES,
    TECHNOLOGY_ERAS,
    TECHNOLOGY_PAGE_SIZES,
    TECHNOLOGY_PLATFORMS,
    TECHNOLOGY_PRICINGS,
    TECHNOLOGY_SORTS,
    TECHNOLOGY_SOURCES,
    TECHNOLOGY_STATUSES,
} from "../constants"
import { CATEGORY_ICONS } from "../lib/category-icons"
import { FIELD_ICONS } from "../lib/field-icons"
import { COUNTRY_FLAGS, PLATFORM_ICONS, SOURCE_ICONS, STATUS_ICONS } from "../lib/filter-icons"
import { FIELD_IDS } from "../lib/fields"
import { MAPPED_FIELD_IDS } from "../lib/learning-maps"
import { LICENSE_FAMILIES } from "../lib/licenses"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"
import type { TechnologyPageSize, TechnologySortId } from "../types"
import { ActiveFilters } from "./active-filters-ui"
import { FilterChip } from "./filter-chip-ui"
import { FilterSelect } from "./filter-select-ui"

type Props = {
    /** How many technologies match the filters. */
    count: number
}

/** Search, the filter selects (field, category, era, source, country...) the sort order and the page size of the catalogue. */
export function FiltersCard({ count }: Props) {
    const { t, i18n } = useTranslation("technologies")
    const search = useTechnologiesFiltersStore((state) => state.search)
    const categories = useTechnologiesFiltersStore((state) => state.categories)
    const fields = useTechnologiesFiltersStore((state) => state.fields)
    const eras = useTechnologiesFiltersStore((state) => state.eras)
    const sources = useTechnologiesFiltersStore((state) => state.sources)
    const openSource = useTechnologiesFiltersStore((state) => state.openSource)
    const countries = useTechnologiesFiltersStore((state) => state.countries)
    const sort = useTechnologiesFiltersStore((state) => state.sort)
    const setSearch = useTechnologiesFiltersStore((state) => state.setSearch)
    const setField = useTechnologiesFiltersStore((state) => state.setField)
    const setCategory = useTechnologiesFiltersStore((state) => state.setCategory)
    const setEra = useTechnologiesFiltersStore((state) => state.setEra)
    const setSource = useTechnologiesFiltersStore((state) => state.setSource)
    const toggleOpenSource = useTechnologiesFiltersStore((state) => state.toggleOpenSource)
    const setCountry = useTechnologiesFiltersStore((state) => state.setCountry)
    const platforms = useTechnologiesFiltersStore((state) => state.platforms)
    const pricing = useTechnologiesFiltersStore((state) => state.pricing)
    const typing = useTechnologiesFiltersStore((state) => state.typing)
    const execution = useTechnologiesFiltersStore((state) => state.execution)
    const setPlatform = useTechnologiesFiltersStore((state) => state.setPlatform)
    const setPricing = useTechnologiesFiltersStore((state) => state.setPricing)
    const setTyping = useTechnologiesFiltersStore((state) => state.setTyping)
    const setExecution = useTechnologiesFiltersStore((state) => state.setExecution)
    const statuses = useTechnologiesFiltersStore((state) => state.statuses)
    const setStatus = useTechnologiesFiltersStore((state) => state.setStatus)
    const licenses = useTechnologiesFiltersStore((state) => state.licenses)
    const setLicense = useTechnologiesFiltersStore((state) => state.setLicense)
    const setSort = useTechnologiesFiltersStore((state) => state.setSort)
    const pageSize = useTechnologiesFiltersStore((state) => state.pageSize)
    const setPageSize = useTechnologiesFiltersStore((state) => state.setPageSize)

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
            <p className="text-sm font-medium">{t("total_count", { count })}</p>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="technologies-search" className="text-sm font-medium">{t("search_label")}</label>
                <div className="relative">
                    <RiSearchLine className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                    <Input
                        id="technologies-search"
                        type="search"
                        value={search}
                        maxLength={MAX_SEARCH_LENGTH}
                        placeholder={t("search_placeholder")}
                        onChange={(event) => setSearch(event.target.value)}
                        className="ps-9"
                    />
                </div>
            </div>

            <FilterSelect
                id="technologies-field"
                label={t("field_label")}
                value={fields[0]}
                options={FIELD_IDS.map((id) => ({ value: id, label: t(`field_${id}`), icon: FIELD_ICONS[id] }))}
                onChange={setField}
            />
            {fields[0] && MAPPED_FIELD_IDS.includes(fields[0]) && (
                <Link href={AppRoutes.technologies_field_map(fields[0])} className="-mt-1 inline-flex w-fit items-center gap-1 text-sm text-highlight hover:underline">
                    <RiRoadMapLine aria-hidden className="size-4" />
                    {t("open_learning_map", { field: t(`field_${fields[0]}`) })}
                </Link>
            )}

            <FilterSelect
                id="technologies-category"
                label={t("category_label")}
                value={categories[0]}
                options={TECHNOLOGY_CATEGORIES.map((id) => ({ value: id, label: t(`category_${id}`), icon: CATEGORY_ICONS[id] }))}
                onChange={setCategory}
            />

            {categories[0] === "language" && (
                <>
                    <FilterSelect
                        id="technologies-typing"
                        label={t("typing_label")}
                        value={typing[0]}
                        options={LANGUAGE_TYPINGS.map((id) => ({ value: id, label: t(`typing_${id}`) }))}
                        onChange={setTyping}
                    />
                    <FilterSelect
                        id="technologies-execution"
                        label={t("execution_label")}
                        value={execution[0]}
                        options={LANGUAGE_EXECUTIONS.map((id) => ({ value: id, label: t(`execution_${id}`) }))}
                        onChange={setExecution}
                    />
                </>
            )}

            <FilterSelect
                id="technologies-era"
                label={t("era_label")}
                value={eras[0]}
                options={TECHNOLOGY_ERAS.map((era) => ({ value: era.id, label: t(`era_${era.id}`) }))}
                onChange={setEra}
            />

            <FilterSelect
                id="technologies-source"
                label={t("source_label")}
                value={sources[0]}
                options={TECHNOLOGY_SOURCES.map((id) => ({ value: id, label: REPOSITORY_PLATFORM_NAMES[id], icon: SOURCE_ICONS[id] }))}
                onChange={setSource}
            />
            <FilterChip label={t("open_source_only")} pressed={openSource} onToggle={toggleOpenSource} />

            <FilterSelect
                id="technologies-license"
                label={t("license_label")}
                value={licenses[0]}
                options={LICENSE_FAMILIES.map((id) => ({ value: id, label: t(`license_${id}`), icon: RiScales3Line }))}
                onChange={setLicense}
            />

            <FilterSelect
                id="technologies-country"
                label={t("country_label")}
                value={countries[0]}
                options={TECHNOLOGY_COUNTRIES.map((id) => ({ value: id, label: t(`country_${id}`), icon: COUNTRY_FLAGS[id] }))}
                iconClassName="h-3.5 w-5 rounded-[2px] ring-1 ring-border"
                onChange={setCountry}
            />

            <FilterSelect
                id="technologies-platform"
                label={t("platform_label")}
                value={platforms[0]}
                options={TECHNOLOGY_PLATFORMS.map((id) => ({ value: id, label: t(`platform_${id}`), icon: PLATFORM_ICONS[id] }))}
                onChange={setPlatform}
            />

            <FilterSelect
                id="technologies-pricing"
                label={t("pricing_label")}
                value={pricing[0]}
                options={TECHNOLOGY_PRICINGS.map((id) => ({ value: id, label: t(`pricing_${id}`) }))}
                onChange={setPricing}
            />

            <FilterSelect
                id="technologies-status"
                label={t("status_label")}
                value={statuses[0]}
                options={TECHNOLOGY_STATUSES.map((id) => ({ value: id, label: t(`status_${id}`), icon: STATUS_ICONS[id] }))}
                onChange={setStatus}
            />

            <div className="flex flex-col gap-1.5">
                <label htmlFor="technologies-sort" className="text-sm font-medium">{t("sort_label")}</label>
                <Select dir={i18n.dir()} value={sort} onValueChange={(value) => setSort(value as TechnologySortId)}>
                    <SelectTrigger id="technologies-sort" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {TECHNOLOGY_SORTS.map((id) => (
                            <SelectItem key={id} value={id} title={t(`sort_${id}_title`)}>{t(`sort_${id}`)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="technologies-page-size" className="text-sm font-medium">{t("per_page_label")}</label>
                <Select dir={i18n.dir()} value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value) as TechnologyPageSize)}>
                    <SelectTrigger id="technologies-page-size" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {TECHNOLOGY_PAGE_SIZES.map((size) => (
                            <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <ActiveFilters />
        </CollapsibleSideCard>
    )
}
