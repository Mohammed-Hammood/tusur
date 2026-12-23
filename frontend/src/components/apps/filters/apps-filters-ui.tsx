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
import { AppCategoryFilters, DefaultAppsFilters } from "@/shared/constants";
import { AppsFiltersT } from "@/shared/types";
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = {
    filters: AppsFiltersT
    setFilters: Dispatch<SetStateAction<AppsFiltersT>>
    resetFilters: () => void
    appsCount: number
}

const LIMITS: AppsFiltersT["limit"][] = [5, 10, 20]

/**
 * Inline filters of the apps page (same behaviour as the articles filters).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function AppsFilters({ appsCount, filters, setFilters, resetFilters }: Props) {
    const { t } = useTranslation("apps")
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<AppsFiltersT>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const D = DefaultAppsFilters
    const categoryLabel = (value: string) =>
        t(`category_${value}`, { defaultValue: AppCategoryFilters.find(c => c.value === value)?.label ?? value })

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.category !== D.category) chips.push({ key: "category", label: categoryLabel(filters.category), clear: () => update({ category: D.category }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(filters.order === "-id" ? "newest_first" : "oldest_first"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={t("filters_label")} label={t("filters_label")}>
        <form
            onSubmit={e => { e.preventDefault(); update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("tools_count")}: {appsCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="apps-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="apps-search"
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
                            onClick={() => { setText(""); update({ query: "" }) }}
                            className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("category")}</Label>
                <Select value={filters.category} onValueChange={category => update({ category: category as AppsFiltersT["category"] })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue placeholder={t("category")} />
                    </SelectTrigger>
                    <SelectContent>
                        {AppCategoryFilters.map(({ value }) => (
                            <SelectItem key={value} value={value}>{categoryLabel(value)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select value={filters.order} onValueChange={order => update({ order: order as AppsFiltersT["order"] })}>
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
                    <Select value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) as AppsFiltersT["limit"] })}>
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
