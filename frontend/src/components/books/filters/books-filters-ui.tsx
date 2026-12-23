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
import { BOOKS_LANGUAGES, BOOKS_LIMITS, LIBRARIES, LIBRARY_FEATURES } from "../lib";
import { DefaultBooksFilters } from "../constants"
import { BooksFiltersTypes, BooksLanguage, BooksSort, Libraries } from "@/shared/types";
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = {
    filters: BooksFiltersTypes
    setFilters: Dispatch<SetStateAction<BooksFiltersTypes>>
    resetFilters: () => void
    booksCount: number
    /** Locks every control while the books are loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const SORTS: BooksSort[] = ["relevance", "newest"]

/**
 * Side filters of the books page (replaces the control panel and the filters popup).
 * - the "Library" filter chooses the API the books come from;
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - a filter that the chosen library cannot use is disabled;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function BooksFilters({ booksCount, filters, setFilters, resetFilters, disabled = false }: Props) {
    const { t } = useTranslation()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)
    // filters that the chosen library cannot use are disabled
    const features = LIBRARY_FEATURES[filters.library]

    const update = (patch: Partial<BooksFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const libraryLabel = (library: Libraries) => t(`library_${library}`)
    const languageLabel = (language: BooksLanguage) => language === "all" ? t("all") : t(`language_${language}`)

    const D = DefaultBooksFilters
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.library !== D.library) chips.push({ key: "library", label: libraryLabel(filters.library), clear: () => update({ library: D.library }) })
    if (features.language && filters.language !== D.language) chips.push({ key: "language", label: languageLabel(filters.language), clear: () => update({ language: D.language }) })
    if (features.sort && filters.sort !== D.sort) chips.push({ key: "sort", label: t(`sort_${filters.sort}`), clear: () => update({ sort: D.sort }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    const trigger = "w-full border border-solid border-input"

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
            aria-busy={disabled}
        >
            <div className="text-sm font-medium">{t("books_total", { count: booksCount })}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="books-search">{t("search_label")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="books-search"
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
                            className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("library_label")}</Label>
                <Select disabled={disabled} value={filters.library} onValueChange={library => update({ library: library as Libraries })}>
                    <SelectTrigger className={trigger}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {LIBRARIES.map(library => <SelectItem key={library} value={library}>{libraryLabel(library)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5" title={features.language ? undefined : t("not_supported")}>
                    <Label>{t("language_label")}</Label>
                    <Select
                        disabled={disabled || !features.language}
                        value={features.language ? filters.language : "all"}
                        onValueChange={language => update({ language: language as BooksLanguage })}
                    >
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {BOOKS_LANGUAGES.map(language => <SelectItem key={language} value={language}>{languageLabel(language)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5" title={features.sort ? undefined : t("not_supported")}>
                    <Label>{t("sort_label")}</Label>
                    <Select
                        disabled={disabled || !features.sort}
                        value={features.sort ? filters.sort : "relevance"}
                        onValueChange={sort => update({ sort: sort as BooksSort })}
                    >
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SORTS.map(sort => <SelectItem key={sort} value={sort}>{t(`sort_${sort}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("per_page_label")}</Label>
                <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                    <SelectTrigger className={trigger}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {BOOKS_LIMITS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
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
                <Button type="submit" className="flex-1" disabled={disabled}>{t("search_label")}</Button>
                <Button type="button" variant="secondary" onClick={reset} disabled={disabled || (chips.length === 0 && !text)}>
                    {t("reset")}
                </Button>
            </div>
        </form>
        </CollapsibleSideCard>
    )
}
