"use client"
import { cn } from "@/shared/lib/cn"
import type { ReactNode } from "react"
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
import { Categories } from "@/shared/constants";
import { ProfilePostsFiltersTypes, PostedByT } from "@/shared/types";
import { CollapsibleSideCard, ControlPanelCard } from "@/components/shared/side-card"
import { categoryKey } from "@/shared/lib/category-key"

type Filters = ProfilePostsFiltersTypes

type Props = {
    filters: Filters
    /** Applies the changed filters (the page number is already reset to 1 in the patch). */
    onChange: (patch: Partial<Filters>) => void
    onReset: () => void
    postsCount: number
    /** Pass only when the visitor may add a post - shows the "Add new post" button. */
    onAdd?: () => void
    /** More buttons next to "Add new post" (the profile page puts "Settings" there). */
    actions?: ReactNode
    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
    /** Shows "Posted by" (anyone / my friends / me): the posts page of a logged in user. */
    showPostedBy?: boolean
}

const CATEGORIES = [
    Categories.all,
    Categories.programming,
    Categories.religion,
    Categories.mathematics,
    Categories.fun,
    Categories.physics,
    Categories.sport,
    Categories.other,
]
const LIMITS = [5, 10, 20]
const DEFAULTS: Filters = { order: "-id", query: "", limit: 10, page: 1, category: Categories.all, posted_by: "all" }
const POSTED_BY: PostedByT[] = ["all", "friends", "me"]

/**
 * Side filters of the posts (they replace the old control panel and the filters popup).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function PostsFilters({ filters, onChange, onReset, postsCount, onAdd, actions, disabled = false, showPostedBy = false }: Props) {
    const { t } = useTranslation("posts")
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<Filters>) => onChange({ ...patch, page: 1 })

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== DEFAULTS.category) chips.push({ key: "category", label: t(categoryKey(filters.category), { ns: "common" }), clear: () => update({ category: DEFAULTS.category }) })
    const postedBy = filters.posted_by ?? "all"
    if (showPostedBy && postedBy !== "all") chips.push({ key: "posted_by", label: t(`posted_by_${postedBy}`), clear: () => update({ posted_by: "all" }) })
    if (filters.order !== DEFAULTS.order) chips.push({ key: "order", label: t(filters.order === "-id" ? "newest_first" : "oldest_first"), clear: () => update({ order: DEFAULTS.order }) })
    if (filters.limit !== DEFAULTS.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: DEFAULTS.limit }) })

    const reset = () => {
        setText("")
        onReset()
    }

    return (<>
        {/* the actions are in the "Control panel" card, never in the filters card */}
        {(onAdd || actions) && (
            <ControlPanelCard>
                <div className={cn("grid gap-2", onAdd && actions && "grid-cols-2")}>
                    {onAdd && (
                        <Button type="button" className="gap-2" onClick={onAdd}>
                            <RiAddLine aria-hidden /> {t("add_new_post")}
                        </Button>
                    )}
                    {actions}
                </div>
            </ControlPanelCard>
        )}
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("posts")}: {postsCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="posts-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="posts-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_posts")}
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
                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{t(categoryKey(c), { ns: "common" })}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            {showPostedBy && (
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="posts-posted-by">{t("posted_by")}</Label>
                    <Select disabled={disabled} value={postedBy} onValueChange={value => update({ posted_by: value as PostedByT })}>
                        <SelectTrigger id="posts-posted-by" className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {POSTED_BY.map(p => <SelectItem key={p} value={p}>{t(`posted_by_${p}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            )}

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as Filters["order"] })}>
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
        </form>
        </CollapsibleSideCard>
    </>)
}
