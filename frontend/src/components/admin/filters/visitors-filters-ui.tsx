"use client"
import { type Dispatch, type SetStateAction } from "react"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiSearchLine } from "react-icons/ri"
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { DefaultVisitorsFilters } from "../constants"
import { VisitorsFiltersTypes } from "@/shared/types";
import { CollapsibleSideCard } from "@/components/shared/side-card"
import type { VisitorsSummaryT } from "../queries/visitors-api"
import { countryFlag, countryName } from "../lib"

type Props = {
    filters: VisitorsFiltersTypes
    setFilters: Dispatch<SetStateAction<VisitorsFiltersTypes>>
    resetFilters: () => void
    /** Visitors that match the filters. */
    visitorsCount: number
    /** All visitors, ignoring the filters. */
    totalCount: number
    /** Visitors per country and per device: the options of the two selects, with their counts. */
    summary?: VisitorsSummaryT
    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const CATEGORIES = ["all", "is_admin", "is_anonymous", "is_authenticated"]
const LIMITS = [10, 25, 50, 75, 100]
const DEVICES = ["desktop", "mobile", "tablet", "bot"]
/** A Select item cannot have an empty value: "all" stands for "" (every country / device). */
const ALL = "all"

/**
 * Side filters of the admin (visitors) page - they replace the old control panel and the filters popup.
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function VisitorsFilters({ visitorsCount, totalCount, filters, setFilters, resetFilters, summary, disabled = false }: Props) {
    const { t, i18n } = useTranslation()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<VisitorsFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const applyNow = () => update({ query: text.trim() })

    const D = DefaultVisitorsFilters
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== D.category) chips.push({ key: "category", label: t(filters.category), clear: () => update({ category: D.category }) })
    if (filters.country) chips.push({ key: "country", label: `${countryFlag(filters.country)} ${countryName(filters.country, i18n.language)}`, clear: () => update({ country: "" }) })
    if (filters.device) chips.push({ key: "device", label: t(`device_${filters.device}`), clear: () => update({ device: "" }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(filters.order === "-id" ? "newest_first" : "oldest_first"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; applyNow() }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("visitors")}: {visitorsCount} / {totalCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="visitors-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="visitors-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_visitors")}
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
                            className="disabled:pointer-events-none disabled:opacity-30 absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("category")}</Label>
                <Select disabled={disabled} value={filters.category} onValueChange={category => update({ category })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue placeholder={t("category")} />
                    </SelectTrigger>
                    <SelectContent>
                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{t(c)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            {/* where and on what: from the API (the IP address -> country; the browser -> device) */}
            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("country")}</Label>
                    <Select disabled={disabled} value={filters.country || ALL} onValueChange={value => update({ country: value === ALL ? "" : value })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>{t("all_countries")}</SelectItem>
                            {(summary?.countries ?? []).filter(row => row.value).map(row => (
                                <SelectItem key={row.value} value={row.value}>
                                    {countryFlag(row.value)} {countryName(row.value, i18n.language)} ({row.count})
                                </SelectItem>
                            ))}
                            {/* a chosen country with no visitors left in the list (another search) stays selectable */}
                            {filters.country && !summary?.countries.some(row => row.value === filters.country) && (
                                <SelectItem value={filters.country}>{countryFlag(filters.country)} {countryName(filters.country, i18n.language)}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("device")}</Label>
                    <Select disabled={disabled} value={filters.device || ALL} onValueChange={value => update({ device: value === ALL ? "" : value })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>{t("all_devices")}</SelectItem>
                            {DEVICES.map(device => {
                                const count = summary?.devices.find(row => row.value === device)?.count ?? 0
                                return <SelectItem key={device} value={device}>{t(`device_${device}`)} ({count})</SelectItem>
                            })}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as VisitorsFiltersTypes["order"] })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="-id">{t("newest_first")}</SelectItem>
                            <SelectItem value="id">{t("oldest_first")}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("show_on_page")}</Label>
                    <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {LIMITS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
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
                                className="disabled:pointer-events-none disabled:opacity-50 inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-2.5 py-1 text-xs hover:bg-secondary/80"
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
                <Button type="button" variant="secondary" onClick={reset} disabled={disabled || (chips.length === 0 && !text)}>
                    {t("reset")}
                </Button>
            </div>

            {/* the licence of the free database (CC BY 4.0) asks for this credit where its data is shown */}
            <p className="text-xs text-muted-foreground">
                <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                    {t("geoip_credit")}
                </a>
            </p>
        </form>
        </CollapsibleSideCard>
    )
}
