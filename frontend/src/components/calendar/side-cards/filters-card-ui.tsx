"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiSearchLine } from "react-icons/ri"
import { Button, Input, Label, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { EVENT_CATEGORIES, SCHOOL_FILTERS } from "../constants"
import { useCalendarStore, useCalendarViewStore } from "../store"
import type { SchoolFilterT } from "../types"

type Props = {
    /** Events listed for the month on the screen. */
    count: number
}

/** Search, tradition and types. The tradition and the types are saved on this device. */
export function CalendarFiltersCard({ count }: Props) {
    const { t, i18n } = useTranslation("calendar")
    const { school, categories, setSchool, toggleCategory, resetFilters } = useCalendarStore()
    const query = useCalendarViewStore((state) => state.query)
    const setQuery = useCalendarViewStore((state) => state.setQuery)

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (query.trim()) chips.push({ key: "query", label: `“${query.trim()}”`, clear: () => setQuery("") })
    if (school !== "all") chips.push({ key: "school", label: t(`school_${school}`), clear: () => setSchool("all") })
    // with one type left there is nothing to remove but the filter itself
    if (categories.length < EVENT_CATEGORIES.length) {
        const label = categories.map((category) => t(`category_${category}`)).join(" · ")
        chips.push({ key: "categories", label, clear: () => EVENT_CATEGORIES.filter((item) => !categories.includes(item)).forEach(toggleCategory) })
    }

    const reset = () => {
        setQuery("")
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
            <p className="text-sm font-medium">{t("events_count", { count })}</p>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="calendar-search">{t("search_label")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="calendar-search"
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t("search_placeholder")}
                        className="ps-8"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <span id="calendar-school" className="text-sm font-medium">{t("school_label")}</span>
                <Tabs dir={i18n.dir()} value={school} onValueChange={(value) => setSchool(value as SchoolFilterT)}>
                    <TabsList aria-labelledby="calendar-school" className="grid w-full grid-cols-3">
                        {SCHOOL_FILTERS.map((value) => <TabsTrigger key={value} value={value}>{t(`school_${value}`)}</TabsTrigger>)}
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex flex-col gap-1.5">
                <span id="calendar-category" className="text-sm font-medium">{t("category_label")}</span>
                <div role="group" aria-labelledby="calendar-category" className="flex flex-wrap gap-2">
                    {EVENT_CATEGORIES.map((category) => {
                        const selected = categories.includes(category)
                        return (
                            <Button
                                key={category}
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-pressed={selected}
                                onClick={() => toggleCategory(category)}
                                className={cn(selected ? "border-highlight" : "opacity-60")}
                            >
                                {t(`category_${category}`)}
                            </Button>
                        )
                    })}
                </div>
            </div>

            {chips.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label={t("active_filters")}>
                    {chips.map(({ key, label, clear }) => (
                        <li key={key}>
                            <button
                                type="button"
                                onClick={clear}
                                aria-label={t("remove_filter", { filter: label })}
                                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
                            >
                                <span>{label}</span>
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <Button type="button" variant="outline" className="self-start" disabled={chips.length === 0} onClick={reset}>{t("reset_filters")}</Button>
        </CollapsibleSideCard>
    )
}
