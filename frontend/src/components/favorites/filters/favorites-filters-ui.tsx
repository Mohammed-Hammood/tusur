"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiSearchLine } from "react-icons/ri"
import {
    Badge,
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { DEFAULT_FAVORITES_FILTERS, FAVORITE_TYPES, FAVORITES_PAGE_SIZES } from "../constants"
import type { FavoritesQueryT } from "../queries"
import type { FavoritesFiltersT } from "../types"

/**
 * Side filters of the favorites page (they replace the old row of type buttons).
 * - the type list is always visible and shows how many favorites each type has;
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function FavoritesFilters({ query }: { query: FavoritesQueryT }) {
    const { t } = useTranslation("favorites")
    const { total, counts, filters, setFilters, resetFilters } = query
    // locks every control while the data is loading (the search box becomes read-only so it keeps the focus)
    const disabled = query.isLoading
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<FavoritesFiltersT>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const D = DEFAULT_FAVORITES_FILTERS
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.activeType !== D.activeType) chips.push({ key: "type", label: t(filters.activeType.toLowerCase()), clear: () => update({ activeType: D.activeType }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
            <form
                onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
                className="flex flex-col gap-4"
                role="search"
            >
                <div className="text-sm font-medium">{t("favorites")}: {total}</div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="favorites-search">{t("search")}</Label>
                    <div className="relative">
                        <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                        <Input
                            id="favorites-search"
                            type="search"
                            value={text}
                            onChange={e => setText(e.target.value)}
                            placeholder={t("search_favorites")}
                            className="ps-8 pe-8 aria-disabled:cursor-wait aria-disabled:opacity-60"
                            autoComplete="off"
                            readOnly={disabled}
                            aria-disabled={disabled}
                        />
                        {text && (
                            <button
                                type="button"
                                disabled={disabled}
                                aria-label={t("clear")}
                                title={t("clear")}
                                onClick={() => { setText(""); update({ query: "" }) }}
                                className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30"
                            >
                                <RiCloseLine />
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-1.5" role="group" aria-labelledby="favorites-type-label">
                    <Label id="favorites-type-label">{t("type")}</Label>
                    <div className="flex flex-wrap gap-1.5 min-[901px]:flex-col">
                        {FAVORITE_TYPES.map(type => {
                            const active = filters.activeType === type
                            return (
                                <button
                                    key={type}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={active}
                                    onClick={() => update({ activeType: type })}
                                    className={cn(
                                        "flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors disabled:cursor-wait disabled:opacity-60",
                                        active
                                            ? "border-highlight bg-highlight/10 font-medium text-highlight"
                                            : "border-border hover:bg-highlight/5"
                                    )}
                                >
                                    <span>{t(type.toLowerCase())}</span>
                                    <Badge variant="outline" className={cn("px-1.5 py-0", active && "border-highlight/40 text-inherit")}>
                                        {counts[type] ?? 0}
                                    </Badge>
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label>{t("show_on_page")}</Label>
                    <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {FAVORITES_PAGE_SIZES.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                {chips.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5" aria-label={t("active_filters")}>
                        {chips.map(chip => (
                            <li key={chip.key}>
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={chip.clear}
                                    title={t("clear")}
                                    className="inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-2.5 py-1 text-xs hover:bg-secondary/80 disabled:pointer-events-none disabled:opacity-50"
                                >
                                    <span>{chip.label}</span>
                                    <RiCloseLine aria-hidden />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="flex gap-2">
                    <Button type="submit" className="flex-1" disabled={disabled}>{t("search")}</Button>
                    <Button type="button" variant="outline" onClick={reset} disabled={disabled || (chips.length === 0 && !text)}>
                        {t("reset")}
                    </Button>
                </div>
            </form>
        </CollapsibleSideCard>
    )
}
