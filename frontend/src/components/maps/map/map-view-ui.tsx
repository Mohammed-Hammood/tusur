"use client"
import "maplibre-gl/dist/maplibre-gl.css"
import { useCallback, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { RiFocus3Line, RiLoader4Line, RiShareLine } from "react-icons/ri"
import { toast } from "react-toastify"
import { Alert, Button, Skeleton } from "@/components/shared/shadcn-ui"
import { useGeolocation } from "../hooks/use-geolocation"
import { useMap } from "../hooks/use-map"
import { viewToQuery } from "../lib/url-view"
import { useMapsStore } from "../store/maps-store"
import type { GeoErrorT, PositionT } from "../types/maps-types"
import { PlacePanel } from "./place-panel-ui"

/** The map with its "My location" and "Share" buttons and the "What's here?" panel. Loaded only in the browser. */
export default function MapView() {
    const { t } = useTranslation()
    const container = useRef<HTMLDivElement>(null)
    const { status, showPosition, currentView } = useMap(container)

    // The geolocation answer arrives later, so it is handed to the newest `showPosition`.
    const showRef = useRef(showPosition)
    useEffect(() => {
        showRef.current = showPosition
    })
    const onPosition = useCallback((position: PositionT) => showRef.current(position), [])
    const onGeoError = useCallback((error: GeoErrorT) => toast.error(t(`location_${error}`)), [t])
    const { locate, locating } = useGeolocation(onPosition, onGeoError)

    /** Copies a link to what is on screen, with the marker if there is one. */
    const share = async () => {
        const view = currentView()
        if (!view) return
        const { origin, pathname, search } = window.location
        try {
            await navigator.clipboard.writeText(`${origin}${pathname}?${viewToQuery(view, useMapsStore.getState().marker, search)}`)
            toast.success(t("link_copied"))
        } catch {
            toast.error(t("copy_failed"))
        }
    }

    return (
        <>
            {/* MapLibre's own CSS assumes left-to-right. */}
            <div ref={container} dir="ltr" className="size-full" />
            {status === "loading" && <Skeleton className="absolute inset-0" />}
            {status === "error" && (
                <div className="absolute inset-0 flex items-center justify-center bg-card p-4">
                    <Alert className="max-w-sm text-center">{t("map_error")}</Alert>
                </div>
            )}
            {status === "ready" && (
                // Styled like MapLibre's own controls (white in every theme), so they read the same over any map style.
                <div className="absolute start-2.5 top-2.5 flex flex-col gap-2 [&>button]:size-[29px] [&>button]:rounded-sm [&>button]:bg-white [&>button]:text-neutral-800 [&>button]:shadow-[0_0_0_2px_rgba(0,0,0,0.1)] [&>button:hover]:bg-neutral-100">
                    <Button type="button" size="icon" variant="ghost" onClick={locate} disabled={locating}
                        aria-label={t(locating ? "locating" : "my_location")} title={t("my_location")}>
                        {locating ? <RiLoader4Line className="animate-spin" /> : <RiFocus3Line />}
                    </Button>
                    <Button type="button" size="icon" variant="ghost" onClick={share}
                        aria-label={t("share")} title={t("share")}>
                        <RiShareLine />
                    </Button>
                </div>
            )}
            {status === "ready" && <PlacePanel />}
        </>
    )
}
