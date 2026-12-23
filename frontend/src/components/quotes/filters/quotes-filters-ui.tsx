"use client"
import { type Dispatch, type ReactNode, type SetStateAction } from "react"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCloseLine, RiSearchLine } from "react-icons/ri"
import { LanguageLabel, LanguageSelect, type LanguageSelectValueT } from "@/components/shared/language-select"
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
} from "@/components/shared/shadcn-ui"
import { DefaultQuotesFilters, ALL_QUOTE_CATEGORIES, QuoteCategories } from "../constants"
import { QuotesFiltersTypes } from "@/shared/types";
import { CollapsibleSideCard, ControlPanelCard } from "@/components/shared/side-card"
import { categoryKey } from "@/shared/lib/category-key"

type Props = {
    filters: QuotesFiltersTypes
    setFilters: Dispatch<SetStateAction<QuotesFiltersTypes>>
    resetFilters: () => void
    quotesCount: number
    /** Pass only for admins - shows the "Add new quote" button. */
    onAdd?: () => void

    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const CATEGORIES = [ALL_QUOTE_CATEGORIES, ...QuoteCategories]
/** The orders of the API, with their labels (quotes.json). */
const ORDERS: { value: QuotesFiltersTypes["order"]; label: string }[] = [
    { value: "newest", label: "sort_newest" },
    { value: "oldest", label: "sort_oldest" },
    { value: "popular", label: "sort_popular" },
]
const LIMITS = [10, 50, 100]


/**
 * Side filters of the quotes page (replaces the control panel and the filters popup).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 * Clicking the author of a quote shows only that author's quotes (a chip removes it).
 */
export function QuotesFilters({ quotesCount, filters, setFilters, resetFilters, onAdd, disabled = false }: Props) {
    const { t } = useTranslation()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<QuotesFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const D = DefaultQuotesFilters
    const categoryLabel = (category: string) => category === "all" ? t("filter_all") : t(categoryKey(category), { ns: "common" })
    const chips: { key: string; label: ReactNode; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== D.category) chips.push({ key: "category", label: categoryLabel(filters.category), clear: () => update({ category: D.category }) })
    if (filters.author_id) chips.push({ key: "author", label: `${t("author")}: ${filters.author_name ?? filters.author_id}`, clear: () => update({ author_id: undefined, author_name: undefined }) })
    if (filters.language !== D.language) chips.push({ key: "language", label: <LanguageLabel language={filters.language as LanguageSelectValueT} flagClassName="h-auto w-4 shrink-0 rounded-[2px]" />, clear: () => update({ language: D.language }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(ORDERS.find(o => o.value === filters.order)?.label ?? "sort_newest"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (<>
        {/* the actions are in the "Control panel" card, never in the filters card */}
        {onAdd && (
            <ControlPanelCard>
                <Button type="button" className="gap-2" onClick={onAdd}>
                    <RiAddLine aria-hidden /> {t("add_quote")}
                </Button>
            </ControlPanelCard>
        )}
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("quotes_count")}: {quotesCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="quotes-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="quotes-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_placeholder")}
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
                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{categoryLabel(c)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="quotes-language">{t("language")}</Label>
                <LanguageSelect
                    id="quotes-language"
                    withAll
                    disabled={disabled}
                    value={filters.language as LanguageSelectValueT}
                    onChange={language => update({ language })}
                />
                {/* a language chosen: also the quotes translated to it (written in another language) */}
                {filters.language !== "all" && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                        <Label htmlFor="quotes-with-translations" className="text-xs font-normal text-muted-foreground">
                            {t("include_translations")}
                        </Label>
                        <Switch
                            id="quotes-with-translations"
                            disabled={disabled}
                            checked={filters.with_translations}
                            onCheckedChange={with_translations => update({ with_translations })}
                        />
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("order")}</Label>
                <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as QuotesFiltersTypes["order"] })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ORDERS.map(o => <SelectItem key={o.value} value={o.value}>{t(o.label)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("per_page")}</Label>
                <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {LIMITS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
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
        </form>
        </CollapsibleSideCard>
    </>)
}
