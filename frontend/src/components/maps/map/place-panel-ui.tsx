"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiFileCopyLine, RiMapPin2Fill } from "react-icons/ri"
import { toast } from "react-toastify"
import { Button, Skeleton } from "@/components/shared/shadcn-ui"
import { formatCoordinates, toMapsLanguage } from "../lib/places"
import { usePlaceAt } from "../queries/maps-queries"
import { useMapsStore } from "../store/maps-store"

/**
 * "What's here?": the name, address and coordinates of the marker, over the bottom of the map.
 * A picked place shows its own address; a clicked point has its address looked up (Nominatim, through our API).
 */
export function PlacePanel() {
    const { t, i18n } = useTranslation()
    const marker = useMapsStore((state) => state.marker)
    const showMarker = useMapsStore((state) => state.showMarker)
    const lookup = usePlaceAt(marker, toMapsLanguage(i18n.language))

    if (!marker) return null

    const place = marker.place ?? lookup.data ?? null
    const coordinates = formatCoordinates(marker.lat, marker.lng)
    const looking = !marker.place && lookup.isPending

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(coordinates)
            toast.success(t("coordinates_copied"))
        } catch {
            toast.error(t("copy_coordinates_failed"))
        }
    }

    return (
        <section
            aria-label={t("place_panel")}
            aria-busy={looking}
            className="absolute inset-x-2 bottom-10 z-10 flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-card-foreground shadow-lg sm:inset-x-auto sm:start-2.5 sm:w-80"
        >
            <div className="flex items-start gap-2">
                <RiMapPin2Fill aria-hidden className="mt-0.5 size-5 shrink-0 text-highlight" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5" aria-live="polite">
                    {looking ? (
                        <>
                            <span className="sr-only">{t("address_loading")}</span>
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-full" />
                        </>
                    ) : (
                        <>
                            <h2 className="truncate text-sm font-semibold">{place?.name ?? t("dropped_pin")}</h2>
                            <p className="line-clamp-2 text-xs text-muted-foreground">
                                {place
                                    ? place.address
                                    : t(lookup.isError ? "address_error" : "address_not_found")}
                            </p>
                        </>
                    )}
                </div>
                <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="-mt-1 -me-1 size-8 shrink-0"
                    onClick={() => showMarker(null)}
                    aria-label={t("close_place")}
                    title={t("close_place")}
                >
                    <RiCloseLine aria-hidden />
                </Button>
            </div>

            <p className="flex items-center gap-1.5 text-xs">
                <span className="text-muted-foreground">{t("coordinates")}:</span>
                <span dir="ltr" className="font-mono">{coordinates}</span>
            </p>

            <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" className="gap-1.5" onClick={copy}>
                    <RiFileCopyLine aria-hidden /> {t("copy_coordinates")}
                </Button>
            </div>
        </section>
    )
}
