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
import { CollapsibleSideCard } from "@/components/shared/side-card"

export type SearchFiltersTypes = {
    type: "all" | "article" | "app"
    order: "id" | "-id"
    limit: 6 | 12 | 24
    page: number
}

export const DefaultSearchFilters: SearchFiltersTypes = { type: "all", order: "-id", limit: 12, page: 1 }

const LIMITS: SearchFiltersTypes["limit"][] = [6, 12, 24]

type Props = {
    /** The search text (kept in the URL by the page). */
    query: string
    onQueryChange: (query: string) => void
    filters: SearchFiltersTypes
    setFilters: Dispatch<SetStateAction<SearchFiltersTypes>>
    resultsCount: number
}

/** Side filters of the search page; same look and behaviour as the apps/books filters. */
export function SearchFilters({ query, onQueryChange, filters, setFilters, resultsCount }: Props) {
    const { t } = useTranslation("search")
    // the typed text is applied only by the Search button (or Enter); the box follows query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(query)

    const update = (patch: Partial<SearchFiltersTypes>) => setFilters(s => ({ ...s, ...patch, page: 1 }))
    const D = DefaultSearchFilters

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (query) chips.push({ key: "query", label: `“${query}”`, clear: () => { setText(""); onQueryChange("") } })
    if (filters.type !== D.type) chips.push({ key: "type", label: t(`type_${filters.type}`), clear: () => update({ type: D.type }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(filters.order === "-id" ? "newest_first" : "oldest_first"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        onQueryChange("")
        setFilters(D)
    }

    return (
        <CollapsibleSideCard title={t("filters_label")} label={t("filters_label")}>
        <form
            onSubmit={e => { e.preventDefault(); onQueryChange(text.trim()) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("results_count")}: {resultsCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="search-page-input">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="search-page-input"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_placeholder")}
                        className="ps-8 pe-8"
                        autoComplete="off"
                    />
                    {text && (
                        <button
                            type="button"
                            aria-label={t("clear")}
                            title={t("clear")}
                            onClick={() => { setText(""); onQueryChange("") }}
                            className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("type")}</Label>
                <Select value={filters.type} onValueChange={type => update({ type: type as SearchFiltersTypes["type"] })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {(["all", "article", "app"] as const).map(v => (
                            <SelectItem key={v} value={v}>{t(`type_${v}`)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select value={filters.order} onValueChange={order => update({ order: order as SearchFiltersTypes["order"] })}>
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
                    <Label>{t("per_page")}</Label>
                    <Select value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) as SearchFiltersTypes["limit"] })}>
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
                                onClick={chip.clear}
                                title={t("clear")}
                                className="inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-2.5 py-1 text-xs hover:bg-secondary/80"
                            >
                                <span>{chip.label}</span>
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div className="flex gap-2">
                <Button type="submit" className="flex-1">{t("search")}</Button>
                <Button type="button" variant="secondary" onClick={reset} disabled={chips.length === 0 && !text}>
                    {t("reset")}
                </Button>
            </div>
        </form>
        </CollapsibleSideCard>
    )
}
