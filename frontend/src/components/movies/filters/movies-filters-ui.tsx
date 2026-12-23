"use client"
import { useState, type Dispatch, type SetStateAction } from "react"
import { useTranslation } from "react-i18next"
import { movieGenreKey } from "../lib"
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
import { DefaultMoviesFilters } from "../constants"
import { MoviesFiltersTypes } from "@/shared/types";
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = {
    filters: MoviesFiltersTypes
    setFilters: Dispatch<SetStateAction<MoviesFiltersTypes>>
    resetFilters: () => void
    moviesCount: number
    /** Locks every control while the movies are loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

/** Genres of the API: the value is sent as is, the label comes from movies.json (`genre_<name>`). */
export const MOVIE_GENRES = [
    "Action", "Adventure", "Animation", "Biography", "Comedy", "Crime", "Documentary", "Drama", "Family",
    "Fantasy", "History", "Horror", "Music", "Musical", "Mystery", "Romance", "Sport", "Superhero",
    "Thriller", "War", "Sci-Fi", "Western", "Film Noir", "Short Film",
] as const

const QUALITIES = ["720p", "1080p", "2160p", "3D"]
const SORTS = ["date_uploaded", "title", "year", "rating", "download_count", "like_count"] as const
const RATINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const LIMITS = [10, 20, 30, 40, 50]

/**
 * Side filters of the movies page (replaces the control panel and the filters popup).
 * - search applies only on the Search button / Enter (typing does not fetch anything);
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed.
 */
export function MoviesFilters({ moviesCount, filters, setFilters, resetFilters, disabled = false }: Props) {
    const { t } = useTranslation()
    const [text, setText] = useState(filters.query_term)

    // The typed text is applied only by the Search button (or Enter), never while typing.
    // Keep the box in sync when the query is changed from outside (reset, chip): adjusted during render, no effect.
    const [appliedQuery, setAppliedQuery] = useState(filters.query_term)
    if (appliedQuery !== filters.query_term) {
        setAppliedQuery(filters.query_term)
        setText(filters.query_term)
    }

    const update = (patch: Partial<MoviesFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const genreLabel = (genre: string) => genre === "all" ? t("all") : t(movieGenreKey(genre), { defaultValue: genre })

    const D = DefaultMoviesFilters
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query_term) chips.push({ key: "query", label: `“${filters.query_term}”`, clear: () => { setText(""); update({ query_term: "" }) } })
    if (filters.genre !== D.genre) chips.push({ key: "genre", label: genreLabel(filters.genre), clear: () => update({ genre: D.genre }) })
    if (filters.quality !== D.quality) chips.push({ key: "quality", label: filters.quality, clear: () => update({ quality: D.quality }) })
    if (filters.rating !== D.rating) chips.push({ key: "rating", label: t("rating_chip", { count: filters.rating }), clear: () => update({ rating: D.rating }) })
    if (filters.sort_by !== D.sort_by) chips.push({ key: "sort", label: t(`sort_${filters.sort_by}`, { defaultValue: filters.sort_by }), clear: () => update({ sort_by: D.sort_by }) })
    if (filters.order_by !== D.order_by) chips.push({ key: "order", label: t(filters.order_by === "asc" ? "order_asc" : "order_desc"), clear: () => update({ order_by: D.order_by }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: t("per_page_chip", { count: filters.limit }), clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    const trigger = "w-full border border-solid border-input"

    return (
        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query_term: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
            aria-busy={disabled}
        >
            <div className="text-sm font-medium">{t("movies_total", { count: moviesCount })}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="movies-search">{t("search_label")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="movies-search"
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
                            onClick={() => { setText(""); update({ query_term: "" }) }}
                            className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("genre_label")}</Label>
                <Select disabled={disabled} value={filters.genre} onValueChange={genre => update({ genre })}>
                    <SelectTrigger className={trigger}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                        <SelectItem value="all">{t("all")}</SelectItem>
                        {MOVIE_GENRES.map(genre => <SelectItem key={genre} value={genre}>{genreLabel(genre)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("quality_label")}</Label>
                    <Select disabled={disabled} value={filters.quality} onValueChange={quality => update({ quality })}>
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{t("all")}</SelectItem>
                            {QUALITIES.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("rating_label")}</Label>
                    <Select disabled={disabled} value={String(filters.rating)} onValueChange={rating => update({ rating: Number(rating) })}>
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {RATINGS.map(r => <SelectItem key={r} value={String(r)}>{r}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("sort_label")}</Label>
                    <Select disabled={disabled} value={filters.sort_by} onValueChange={sort_by => update({ sort_by })}>
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SORTS.map(sort => <SelectItem key={sort} value={sort}>{t(`sort_${sort}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order_label")}</Label>
                    <Select disabled={disabled} value={filters.order_by} onValueChange={order_by => update({ order_by })}>
                        <SelectTrigger className={trigger}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="desc">{t("order_desc")}</SelectItem>
                            <SelectItem value="asc">{t("order_asc")}</SelectItem>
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
