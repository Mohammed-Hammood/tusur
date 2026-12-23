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
import { DefaultUsersFilters } from "../constants"
import { UsersFiltersTypes } from "@/shared/types";
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = {
    filters: UsersFiltersTypes
    setFilters: Dispatch<SetStateAction<UsersFiltersTypes>>
    resetFilters: () => void
    usersCount: number

    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const LIMITS = [10, 50, 100]

/**
 * Inline filters of the users page (same pattern as the articles page, no popup).
 * - the the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function UsersFilters({ usersCount, filters, setFilters, resetFilters, disabled = false }: Props) {
    const { t } = useTranslation()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<UsersFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const D = DefaultUsersFilters
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.show !== D.show) chips.push({ key: "show", label: t("show_friends"), clear: () => update({ show: D.show }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(filters.order === "-id" ? "order_newest" : "order_oldest"), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={t("filters_title")} label={t("filters_title")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("users_total", { count: usersCount })}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="users-search">{t("search_label")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="users-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_placeholder")}
                        title={t("search_placeholder")}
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
                <Label htmlFor="users-show">{t("show_label")}</Label>
                <Select disabled={disabled} value={filters.show} onValueChange={show => update({ show: show as UsersFiltersTypes["show"] })}>
                    <SelectTrigger id="users-show" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t("show_all")}</SelectItem>
                        <SelectItem value="friends">{t("show_friends")}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order_label")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as UsersFiltersTypes["order"] })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="id">{t("order_oldest")}</SelectItem>
                            <SelectItem value="-id">{t("order_newest")}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("per_page_label")}</Label>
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
                <Button type="submit" className="flex-1" disabled={disabled}>{t("search_label")}</Button>
                <Button type="button" variant="secondary" onClick={reset} disabled={disabled || (chips.length === 0 && !text)}>
                    {t("reset")}
                </Button>
            </div>
        </form>
        </CollapsibleSideCard>
    )
}
