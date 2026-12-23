"use client"
import { useId, useState, type KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiLoader4Line, RiMapPin2Line, RiSearchLine } from "react-icons/ri"
import { Input } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { SEARCH_BIAS_MIN_ZOOM, SEARCH_DEBOUNCE_MS, SEARCH_MAX_CHARS, SEARCH_MIN_CHARS } from "../constants/maps-constants"
import { useDebouncedValue } from "../hooks/use-debounced-value"
import { roundCoordinate, toMapsLanguage } from "../lib/places"
import { usePlaceSearch } from "../queries/maps-queries"
import { useMapsStore } from "../store/maps-store"
import type { PlaceT } from "../types/maps-types"

/**
 * The search card: suggestions while typing (after a short pause), biased to the map's center when the map shows
 * a city or a region rather than the whole world. Picking one moves the map there, drops the marker and remembers
 * the place in the recent places. Keyboard: arrows choose, Enter picks, Escape closes the list (then clears).
 */
export function MapsSearch() {
    const { t, i18n } = useTranslation()
    const listId = useId()
    const [text, setText] = useState("")
    const [open, setOpen] = useState(false)
    const [active, setActive] = useState(-1)
    const query = useDebouncedValue(text.trim(), SEARCH_DEBOUNCE_MS)

    // Rounded to ~10 km, so moving the map a little doesn't ask for the same suggestions again.
    const view = useMapsStore((state) => state.view)
    const near = view && view.z >= SEARCH_BIAS_MIN_ZOOM
        ? { lat: roundCoordinate(view.lat, 1), lng: roundCoordinate(view.lng, 1) }
        : null
    const search = usePlaceSearch(query, near, toMapsLanguage(i18n.language))
    const results = search.data ?? []

    const typed = text.trim().length >= SEARCH_MIN_CHARS
    // A finished answer for exactly what is typed (not the previous suggestions kept while loading).
    const settled = typed && query === text.trim() && !search.isFetching && !search.isPlaceholderData
    const showList = open && typed && results.length > 0
    const activeId = showList && active >= 0 ? `${listId}-option-${active}` : undefined

    const pick = (place: PlaceT) => {
        const store = useMapsStore.getState()
        store.showMarker({ lat: place.lat, lng: place.lng, place }, true)
        store.addRecent(place)
        setText(place.name)
        setOpen(false)
        setActive(-1)
    }

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (results.length === 0) return
            event.preventDefault()
            setOpen(true)
            const step = event.key === "ArrowDown" ? 1 : -1
            setActive((current) => (current + step + results.length) % results.length)
        } else if (event.key === "Enter") {
            event.preventDefault()
            if (showList) pick(results[Math.max(active, 0)])
        } else if (event.key === "Escape") {
            if (showList) {
                event.preventDefault()
                setOpen(false)
                setActive(-1)
            } else if (text) {
                event.preventDefault()
                setText("")
            }
        }
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiSearchLine aria-hidden /> {t("search_title")}</span>}
            label={t("search_title")}
        >
            <form role="search" onSubmit={(event) => event.preventDefault()} className="relative">
                <label htmlFor={`${listId}-input`} className="sr-only">{t("search_label")}</label>
                <Input
                    id={`${listId}-input`}
                    type="text"
                    role="combobox"
                    aria-expanded={showList}
                    aria-controls={`${listId}-list`}
                    aria-autocomplete="list"
                    aria-activedescendant={activeId}
                    value={text}
                    maxLength={SEARCH_MAX_CHARS}
                    placeholder={t("search_placeholder")}
                    onChange={(event) => {
                        setText(event.target.value)
                        setOpen(true)
                        setActive(-1)
                    }}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onKeyDown={onKeyDown}
                    className="pe-16"
                />
                <div className="absolute inset-y-0 end-1 flex items-center gap-0.5">
                    {typed && search.isFetching && (
                        <RiLoader4Line aria-hidden className="size-4 animate-spin text-muted-foreground" />
                    )}
                    {text && (
                        <button
                            type="button"
                            onClick={() => {
                                setText("")
                                setActive(-1)
                            }}
                            aria-label={t("search_clear")}
                            title={t("search_clear")}
                            className="rounded-sm p-1.5 text-muted-foreground hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <RiCloseLine aria-hidden />
                        </button>
                    )}
                </div>

                <ul
                    id={`${listId}-list`}
                    role="listbox"
                    aria-label={t("search_results")}
                    hidden={!showList}
                    className="mt-1.5 flex max-h-80 flex-col overflow-y-auto rounded-md border border-border bg-card py-1"
                >
                    {results.map((place, index) => (
                        <li
                            key={place.id}
                            id={`${listId}-option-${index}`}
                            role="option"
                            aria-selected={index === active}
                            // keeps the focus in the input, so the list doesn't close before the click
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => pick(place)}
                            onMouseEnter={() => setActive(index)}
                            className={cn(
                                "flex cursor-pointer items-start gap-2 px-2.5 py-1.5 text-start",
                                index === active && "bg-highlight/10",
                            )}
                        >
                            <RiMapPin2Line aria-hidden className="mt-0.5 shrink-0 opacity-60" />
                            <span className="flex min-w-0 flex-col">
                                <span className="truncate text-sm font-medium">{place.name}</span>
                                {place.address && <span className="truncate text-xs text-muted-foreground">{place.address}</span>}
                            </span>
                        </li>
                    ))}
                </ul>
            </form>

            <p role="status" className="text-xs text-muted-foreground empty:hidden">
                {typed && search.isError
                    ? t("search_error")
                    : settled && results.length === 0
                        ? t("search_no_results")
                        : typed && search.isFetching && results.length === 0
                            ? t("searching")
                            : ""}
            </p>
        </CollapsibleSideCard>
    )
}
