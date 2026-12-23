"use client"
import dynamic from "next/dynamic"
import { Suspense } from "react"
import { Skeleton } from "@/components/shared/shadcn-ui"

// maplibre-gl is large: it is downloaded only here, in the browser.
const MapView = dynamic(() => import("./map-view-ui"), {
    ssr: false,
    loading: () => <Skeleton className="size-full" />,
})

/** The map's frame. Its fixed size keeps the layout still while the map loads. */
export function MapsMap() {
    return (
        <div className="relative h-[60dvh] w-full overflow-hidden rounded-xl border border-border bg-card lg:h-[calc(100dvh-9rem)]">
            {/* The view is read with useSearchParams, which needs a Suspense boundary. */}
            <Suspense fallback={<Skeleton className="size-full" />}>
                <MapView />
            </Suspense>
        </div>
    )
}
