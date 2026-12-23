"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiSearchLine } from "react-icons/ri"
import { Button, Input, Label } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib/cn"
import { PROVIDER_GROUPS } from "./providers-data"

export type ProvidersFiltersT = {
    query: string
    /** The id of a group of PROVIDER_GROUPS; "" = every category. */
    category: string
}

export const DEFAULT_PROVIDERS_FILTERS: ProvidersFiltersT = { query: "", category: "" }

type Props = {
    filters: ProvidersFiltersT
    onChange: (filters: ProvidersFiltersT) => void
    /** Services that match the search, by category id: the numbers on the chips. */
    counts: Readonly<Record<string, number>>
    shown: number
    total: number
}

/** Search and category filters of the providers page. The list is short and local, so they apply while typing. */
export function ProvidersFilters({ filters, onChange, counts, shown, total }: Props) {
    const { t } = useTranslation("admin")
    const isFiltered = filters.query.trim() !== "" || filters.category !== ""
    const matches = Object.values(counts).reduce((sum, count) => sum + count, 0)
    const options = [
        { id: "", icon: null, label: t("all"), count: matches },
        ...PROVIDER_GROUPS.map(({ id, icon }) => ({ id, icon, label: t(`providers_group_${id}`), count: counts[id] ?? 0 })),
    ]

    return (
        <div role="search" aria-label={t("filters")} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="providers-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="providers-search"
                        // not "search": the browser would add a second clear button
                        type="text"
                        value={filters.query}
                        onChange={event => onChange({ ...filters, query: event.target.value })}
                        placeholder={t("providers_search")}
                        className="ps-8 pe-8"
                        autoComplete="off"
                    />
                    {filters.query && (
                        <button
                            type="button"
                            aria-label={t("clear")}
                            title={t("clear")}
                            onClick={() => onChange({ ...filters, query: "" })}
                            className="absolute inset-e-2 top-1/2 w-fit -translate-y-1/2 bg-transparent text-inherit opacity-60 hover:opacity-100"
                        >
                            <RiCloseLine aria-hidden />
                        </button>
                    )}
                </div>
            </div>

            <div role="group" aria-label={t("category")} className="flex flex-col gap-1.5">
                <span aria-hidden className="text-sm font-medium">{t("category")}</span>
                <div className="flex flex-wrap gap-1.5">
                    {options.map(({ id, icon: Icon, label, count }) => {
                        const pressed = filters.category === id
                        return (
                            <button
                                key={id || "all"}
                                type="button"
                                aria-pressed={pressed}
                                onClick={() => onChange({ ...filters, category: pressed ? "" : id })}
                                // bg/text/width are explicit: the global `button` rule of globals.css paints every button
                                className={cn(
                                    "inline-flex w-fit items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                    pressed ? "border-highlight bg-highlight/10 text-highlight" : "border-border bg-transparent text-inherit hover:bg-accent",
                                    count === 0 && !pressed && "opacity-50",
                                )}
                            >
                                {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                                {label}
                                <span className="text-xs tabular-nums opacity-70">{count}</span>
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className="flex items-center justify-between gap-2">
                <p aria-live="polite" className="text-sm text-muted-foreground">{t("providers_shown", { shown, total })}</p>
                <Button type="button" variant="secondary" size="sm" disabled={!isFiltered} onClick={() => onChange(DEFAULT_PROVIDERS_FILTERS)}>
                    {t("reset")}
                </Button>
            </div>
        </div>
    )
}
