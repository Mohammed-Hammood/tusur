"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine } from "react-icons/ri"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { HIGHLIGHT_BADGE_CLASS } from "@/shared/constants/badges"
import { REPOSITORY_PLATFORM_NAMES } from "../constants"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"

/** Removable chips of the active filters and the Reset button. */
export function ActiveFilters() {
    const { t } = useTranslation("technologies")
    const search = useTechnologiesFiltersStore((state) => state.search)
    const categories = useTechnologiesFiltersStore((state) => state.categories)
    const fields = useTechnologiesFiltersStore((state) => state.fields)
    const eras = useTechnologiesFiltersStore((state) => state.eras)
    const sources = useTechnologiesFiltersStore((state) => state.sources)
    const openSource = useTechnologiesFiltersStore((state) => state.openSource)
    const countries = useTechnologiesFiltersStore((state) => state.countries)
    const setSearch = useTechnologiesFiltersStore((state) => state.setSearch)
    const toggleField = useTechnologiesFiltersStore((state) => state.toggleField)
    const toggleCategory = useTechnologiesFiltersStore((state) => state.toggleCategory)
    const toggleEra = useTechnologiesFiltersStore((state) => state.toggleEra)
    const toggleSource = useTechnologiesFiltersStore((state) => state.toggleSource)
    const toggleOpenSource = useTechnologiesFiltersStore((state) => state.toggleOpenSource)
    const toggleCountry = useTechnologiesFiltersStore((state) => state.toggleCountry)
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
    const reset = useTechnologiesFiltersStore((state) => state.reset)

    const chips = [
        ...(search.trim() ? [{ key: "search", label: t("search_chip", { query: search.trim() }), remove: () => setSearch("") }] : []),
        ...fields.map((id) => ({ key: `field-${id}`, filter: "field_label", label: t(`field_${id}`), remove: () => toggleField(id) })),
        ...categories.map((id) => ({ key: `category-${id}`, filter: "category_label", label: t(`category_${id}`), remove: () => toggleCategory(id) })),
        ...eras.map((id) => ({ key: `era-${id}`, filter: "era_label", label: t(`era_${id}`), remove: () => toggleEra(id) })),
        ...sources.map((id) => ({ key: `source-${id}`, filter: "source_label", label: REPOSITORY_PLATFORM_NAMES[id], remove: () => toggleSource(id) })),
        ...(openSource ? [{ key: "open-source", label: t("open_source_only"), remove: toggleOpenSource }] : []),
        ...countries.map((id) => ({ key: `country-${id}`, filter: "country_label", label: t(`country_${id}`), remove: () => toggleCountry(id) })),
        ...typing.map((id) => ({ key: `typing-${id}`, filter: "typing_label", label: t(`typing_${id}`), remove: () => setTyping(null) })),
        ...execution.map((id) => ({ key: `execution-${id}`, filter: "execution_label", label: t(`execution_${id}`), remove: () => setExecution(null) })),
        ...platforms.map((id) => ({ key: `platform-${id}`, filter: "platform_label", label: t(`platform_${id}`), remove: () => setPlatform(null) })),
        ...pricing.map((id) => ({ key: `pricing-${id}`, filter: "pricing_label", label: t(`pricing_${id}`), remove: () => setPricing(null) })),
        ...licenses.map((id) => ({ key: `license-${id}`, filter: "license_label", label: t(`license_${id}`), remove: () => setLicense(null) })),
        ...statuses.map((id) => ({ key: `status-${id}`, filter: "status_label", label: t(`status_${id}`), remove: () => setStatus(null) })),
    ]

    if (chips.length === 0) return null

    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{t("active_filters")}</p>
            <div className="flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                    <Badge key={chip.key} variant="outline" title={"filter" in chip ? t("badge_title", { label: t(chip.filter), value: chip.label }) : chip.label} className={cn(HIGHLIGHT_BADGE_CLASS, "gap-1 ps-2 pe-1")}>
                        {chip.label}
                        <button
                            type="button"
                            onClick={chip.remove}
                            aria-label={t("remove_filter", { name: chip.label })}
                            className="w-fit rounded-sm bg-transparent p-0.5 text-inherit hover:bg-highlight/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <RiCloseLine className="size-3" aria-hidden />
                        </button>
                    </Badge>
                ))}
                <Button variant="outline" size="sm" onClick={reset}>
                    {t("reset")}
                </Button>
            </div>
        </div>
    )
}
