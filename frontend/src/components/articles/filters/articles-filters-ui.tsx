"use client"
import { type Dispatch, type ReactNode, type SetStateAction } from "react"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCloseLine, RiSearchLine } from "react-icons/ri"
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
import { CollapsibleSideCard, SideCard } from "@/components/shared/side-card"
import { LanguageLabel, LanguageSelect, type LanguageSelectValueT } from "@/components/shared/language-select"
import { ALL_ARTICLE_CATEGORIES, ArticleCategories, DefaultArticlesFilters } from "../constants"
import { ArticlesFiltersTypes } from "@/shared/types";
import { useArticleCategoryName } from "../hooks"
import { CategorySelect } from "../category-select"

type Props = {
    filters: ArticlesFiltersTypes
    setFilters: Dispatch<SetStateAction<ArticlesFiltersTypes>>
    resetFilters: () => void
    articlesCount: number
    /** Pass only for admins - shows the "Add new article" button. */
    onAdd?: () => void

    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const CATEGORIES = [ALL_ARTICLE_CATEGORIES, ...ArticleCategories]
const LIMITS = [5, 10, 20]
/** The orders of the API, with their labels (articles.json). */
const ORDERS: { value: ArticlesFiltersTypes["order"]; label: string }[] = [
    { value: "newest", label: "newest_first" },
    { value: "oldest", label: "oldest_first" },
    { value: "updated", label: "last_updated" },
    { value: "rating", label: "best_rated" },
]

/**
 * Inline filters of the articles page (there is no filters popup any more).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function ArticlesFilters({ articlesCount, filters, setFilters, resetFilters, onAdd, disabled = false }: Props) {
    const { t } = useTranslation("articles")
    const categoryName = useArticleCategoryName()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<ArticlesFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const applyNow = () => update({ query: text.trim() })

    const D = DefaultArticlesFilters
    const chips: { key: string; label: ReactNode; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== D.category) chips.push({ key: "category", label: categoryName(filters.category), clear: () => update({ category: D.category }) })
    if (filters.language !== D.language) chips.push({ key: "language", label: <LanguageLabel language={filters.language as LanguageSelectValueT} flagClassName="h-auto w-4 shrink-0 rounded-[2px]" />, clear: () => update({ language: D.language }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(ORDERS.find(o => o.value === filters.order)?.label ?? "newest_first"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (<>
        {/* outside the filters card, so it stays visible when the filters are collapsed (mobile) */}
        {onAdd && (
            <SideCard>
                <Button type="button" variant="outline" className="gap-2" onClick={onAdd}>
                    <RiAddLine aria-hidden /> {t("article_add_title")}
                </Button>
            </SideCard>
        )}
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; applyNow() }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("articles")}: {articlesCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="articles-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute start-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="articles-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search")}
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
                            className="disabled:pointer-events-none disabled:opacity-30 absolute end-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="articles-category">{t("categories")}</Label>
                <CategorySelect
                    id="articles-category"
                    disabled={disabled}
                    value={filters.category}
                    onChange={category => update({ category })}
                    categories={CATEGORIES}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="articles-language">{t("language")}</Label>
                <LanguageSelect
                    id="articles-language"
                    withAll
                    disabled={disabled}
                    value={filters.language as LanguageSelectValueT}
                    onChange={language => update({ language })}
                />
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as ArticlesFiltersTypes["order"] })}>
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
                                className="disabled:pointer-events-none disabled:opacity-50 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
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