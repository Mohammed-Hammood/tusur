"use client"
import { type Dispatch, type SetStateAction } from "react"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { useAuth } from "@/components/shared/hooks"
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
import { Categories } from "@/shared/constants";
import { DefaultImagesFilters, ImageCategories, EXTERNAL_DEFAULT_LIMIT, EXTERNAL_LIMITS } from "../constants"
import type { ImagesFiltersTypes, ImagesProviderTypes } from "@/shared/types";
import { categoryKey } from "@/shared/lib/category-key"

type Props = {
    filters: ImagesFiltersTypes
    setFilters: Dispatch<SetStateAction<ImagesFiltersTypes>>
    resetFilters: () => void
    imagesCount: number
    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const CATEGORIES = [Categories.all, ...ImageCategories]
const LIMITS = [50, 75, 100]

/**
 * Sidebar filters of the gallery page (replaces the filters popup and the control panel).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed;
 * - admins also choose where to search: the site's gallery (default), Unsplash or Pixabay. Those have no
 *   categories or order here (they sort by relevance or popularity) and show at most 30 photos a page.
 */
export function ImagesFilters({ imagesCount, filters, setFilters, resetFilters, disabled = false }: Props) {
    const { t } = useTranslation("images")
    const { isAdmin } = useAuth()
    // Unsplash or Pixabay
    const external = filters.provider !== "site"
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<ImagesFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const applyNow = () => update({ query: text.trim() })

    const D = DefaultImagesFilters
    const defaultLimit = external ? EXTERNAL_DEFAULT_LIMIT : D.limit
    const limits = external ? EXTERNAL_LIMITS : LIMITS

    // a new source starts from its own defaults (the category and order do not apply to Unsplash and Pixabay)
    const changeProvider = (provider: ImagesProviderTypes) => update({
        provider,
        category: D.category,
        order: D.order,
        limit: provider === "site" ? D.limit : EXTERNAL_DEFAULT_LIMIT,
    })
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== D.category) chips.push({ key: "category", label: t(categoryKey(filters.category), { ns: "common" }), clear: () => update({ category: D.category }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(filters.order === "newest" ? "newest_first" : "oldest_first"), clear: () => update({ order: D.order }) })
    if (filters.limit !== defaultLimit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: defaultLimit }) })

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
            {isAdmin && (
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="images-provider">{t("search_source")}</Label>
                    <Select disabled={disabled} value={filters.provider} onValueChange={value => changeProvider(value as ImagesProviderTypes)}>
                        <SelectTrigger id="images-provider" className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="site">{t("search_source_site")}</SelectItem>
                            <SelectItem value="unsplash">{t("search_source_unsplash")}</SelectItem>
                            <SelectItem value="pixabay">{t("search_source_pixabay")}</SelectItem>
                        </SelectContent>
                    </Select>
                    {external && <p className="text-xs text-muted-foreground">{t(`search_source_${filters.provider}_note`)}</p>}
                </div>
            )}

            <div className="text-sm font-medium">{t("images")}: {imagesCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="images-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="images-search"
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

            {!external && <div className="flex flex-col gap-1.5">
                <Label>{t("categories")}</Label>
                <Select disabled={disabled} value={filters.category} onValueChange={category => update({ category })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue placeholder={t("categories")} />
                    </SelectTrigger>
                    <SelectContent>
                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{t(categoryKey(c), { ns: "common" })}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>}

            <div className={external ? "flex flex-col" : "grid grid-cols-2 gap-2"}>
                {!external && <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as ImagesFiltersTypes["order"] })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">{t("newest_first")}</SelectItem>
                            <SelectItem value="oldest">{t("oldest_first")}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>}
                <div className="flex flex-col gap-1.5">
                    <Label>{t("per_page")}</Label>
                    <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {limits.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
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
    )
}
