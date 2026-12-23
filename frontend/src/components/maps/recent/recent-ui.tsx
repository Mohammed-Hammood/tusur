"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine, RiMapPin2Line } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { RECENT_LIMIT } from "../constants/maps-constants"
import { useMapsData } from "../hooks/use-maps-data"
import { useMapsStore } from "../store/maps-store"
import type { PlaceT } from "../types/maps-types"

/** The last places picked from the search, saved on this device. Picking one moves the map there again. */
export function MapsRecent() {
    const { t } = useTranslation()
    const ready = useMapsData()
    const recent = useMapsStore((state) => state.recent)
    const markerId = useMapsStore((state) => state.marker?.place?.id)
    const [confirmClear, setConfirmClear] = useState(false)
    const places = ready ? recent : []

    const open = (place: PlaceT) => {
        const store = useMapsStore.getState()
        store.showMarker({ lat: place.lat, lng: place.lng, place }, true)
        store.addRecent(place)
    }

    /** Asks once ("Press again to clear"), so one click can't erase the list. */
    const clear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), 3000)
            return
        }
        useMapsStore.getState().clearRecent()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("recent_title")}</span>}
            label={t("recent_title")}
        >
            {places.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant={confirmClear ? "destructive" : "ghost"}
                        className="h-8 gap-1.5 self-start px-2"
                        onClick={clear}
                    >
                        <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "recent_clear_confirm" : "recent_clear")}
                    </Button>
                </div>
            )}
            <p className={cn("text-xs text-muted-foreground", places.length > 0 && "-mt-1")}>{t("recent_hint", { count: RECENT_LIMIT })}</p>

            {places.length === 0 ? (
                <div className="flex flex-col items-center gap-1 rounded-md border border-dashed p-6 text-center">
                    <p className="text-sm font-medium">{t("recent_empty")}</p>
                    <p className="text-xs text-muted-foreground">{t("recent_empty_hint")}</p>
                </div>
            ) : (
                <ul className="flex flex-col gap-2">
                    {places.map((place) => {
                        const isActive = place.id === markerId
                        return (
                            <li
                                key={place.id}
                                className={cn(
                                    "relative rounded-md border transition-colors hover:border-highlight",
                                    isActive && "border-highlight bg-highlight/5",
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => open(place)}
                                    aria-current={isActive ? "true" : undefined}
                                    className="flex w-full flex-col gap-0.5 rounded-md p-2 pe-8 text-start focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                                        <RiMapPin2Line aria-hidden className="shrink-0 opacity-60" />
                                        <span className="truncate">{place.name}</span>
                                    </span>
                                    {place.address && <span className="truncate text-xs text-muted-foreground">{place.address}</span>}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => useMapsStore.getState().removeRecent(place.id)}
                                    title={t("recent_remove")}
                                    aria-label={`${t("recent_remove")}: ${place.name}`}
                                    className="absolute inset-e-1.5 top-1.5 rounded-sm p-0.5 opacity-60 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <RiCloseLine aria-hidden />
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
