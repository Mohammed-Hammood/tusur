"use client"
import { useEffect, useRef, useState, type RefObject } from "react"
import * as maplibregl from "maplibre-gl"
import { useTranslation } from "react-i18next"
import {
    ACCURACY_COLOR, ACCURACY_SOURCE, DEFAULT_POINT_ZOOM, DEFAULT_VIEW, LONG_PRESS_MS, MAP_STYLE_URLS, MARKER_COLOR,
    MAX_ZOOM, MY_LOCATION_MAX_ZOOM, PLACE_MAX_FIT_ZOOM, PLACE_ZOOM, RTL_LANGUAGES, RTL_PLUGIN_URL,
} from "../constants/maps-constants"
import { accuracyCircle } from "../lib/accuracy-circle"
import { applyLabelLanguage } from "../lib/label-language"
import { useMapsStore } from "../store/maps-store"
import type { MapStyleT, MapViewT, MarkerT, PositionT } from "../types/maps-types"
import { useMapsData } from "./use-maps-data"
import { useUrlView } from "./use-url-view"

/** Below this width the attribution starts collapsed into its (i) button, so it doesn't cover the scale bar. */
const COMPACT_ATTRIBUTION_WIDTH = 640

/** Loads Arabic/Persian text shaping once per page load (a second call would throw). */
const loadRtlPlugin = () => {
    if (maplibregl.getRTLTextPluginStatus() !== "unavailable") return
    maplibregl.setRTLTextPlugin(RTL_PLUGIN_URL, true).catch((error: unknown) => console.warn(error))
}

/** Draws the accuracy circle; also needed after a style change, which drops custom layers. */
const drawAccuracy = (map: maplibregl.Map, position: PositionT) => {
    const data = accuracyCircle(position)
    const source = map.getSource<maplibregl.GeoJSONSource>(ACCURACY_SOURCE)
    if (source) return void source.setData(data)
    map.addSource(ACCURACY_SOURCE, { type: "geojson", data })
    map.addLayer({
        id: ACCURACY_SOURCE,
        type: "fill",
        source: ACCURACY_SOURCE,
        paint: { "fill-color": ACCURACY_COLOR, "fill-opacity": 0.18, "fill-outline-color": ACCURACY_COLOR },
    })
}

/** Brings the map to a marker: a place with an extent is fitted, a point is flown to (never zooming out). */
const moveTo = (map: maplibregl.Map, marker: MarkerT) => {
    const bbox = marker.place?.bbox
    if (bbox && (bbox[2] - bbox[0] > 1e-4 || bbox[3] - bbox[1] > 1e-4)) {
        map.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 48, maxZoom: PLACE_MAX_FIT_ZOOM })
    } else {
        map.flyTo({ center: [marker.lng, marker.lat], zoom: Math.max(map.getZoom(), PLACE_ZOOM) })
    }
}

/** The view on screen. */
const viewOf = (map: maplibregl.Map): MapViewT => {
    const center = map.getCenter().wrap()
    return { lat: center.lat, lng: center.lng, z: map.getZoom() }
}

/** Creates the MapLibre map inside `container` and keeps it in step with the store and the URL. */
export const useMap = (container: RefObject<HTMLDivElement | null>) => {
    const { t, i18n } = useTranslation()
    const language = i18n.language.split("-")[0]
    const mapRef = useRef<maplibregl.Map | null>(null)
    const positionRef = useRef<PositionT | null>(null)
    const markerRef = useRef<maplibregl.Marker | null>(null)
    const styleRef = useRef<MapStyleT>("normal")
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
    const saved = useMapsData()
    const style = useMapsStore((state) => state.style)
    const { readUrlView, readUrlMarker, writeUrlView } = useUrlView()

    useEffect(() => {
        if (!saved || !container.current) return
        const store = useMapsStore.getState()
        // The URL decides the marker: none in it clears one left in memory by an earlier visit of the page.
        const urlMarker = readUrlMarker()
        store.showMarker(urlMarker)
        const view = readUrlView()
            ?? (urlMarker && { lat: urlMarker.lat, lng: urlMarker.lng, z: DEFAULT_POINT_ZOOM })
            ?? store.view
            ?? DEFAULT_VIEW
        if (RTL_LANGUAGES.includes(language)) loadRtlPlugin()

        let map: maplibregl.Map
        try {
            map = new maplibregl.Map({
                container: container.current,
                style: MAP_STYLE_URLS[store.style],
                center: [view.lng, view.lat],
                zoom: view.z,
                maxZoom: MAX_ZOOM,
                attributionControl: { compact: container.current.clientWidth < COMPACT_ATTRIBUTION_WIDTH },
                locale: {
                    "Map.Title": t("map_label"),
                    "NavigationControl.ZoomIn": t("zoom_in"),
                    "NavigationControl.ZoomOut": t("zoom_out"),
                    "NavigationControl.ResetBearing": t("reset_north"),
                    "AttributionControl.ToggleAttribution": t("toggle_attribution"),
                    "ScaleControl.Meters": t("unit_m"),
                    "ScaleControl.Kilometers": t("unit_km"),
                },
            })
        } catch (error) {
            // No WebGL: show the message instead of crashing the page.
            console.warn(error)
            queueMicrotask(() => setStatus("error"))
            return
        }
        mapRef.current = map
        styleRef.current = store.style
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), i18n.dir() === "rtl" ? "top-left" : "top-right")
        map.addControl(new maplibregl.ScaleControl(), "bottom-left")

        const writeUrl = () => writeUrlView(viewOf(map), useMapsStore.getState().marker)

        // The marker follows the store: the search, the recent places and clicks only change the store.
        let pin: maplibregl.Marker | null = null
        const showPin = (marker: MarkerT | null) => {
            if (!marker) {
                pin?.remove()
                pin = null
                return
            }
            pin ??= new maplibregl.Marker({ color: MARKER_COLOR })
            pin.setLngLat([marker.lng, marker.lat]).addTo(map)
        }
        showPin(useMapsStore.getState().marker)
        const unsubscribe = useMapsStore.subscribe((state, previous) => {
            if (state.marker !== previous.marker) {
                showPin(state.marker)
                writeUrl()
            }
            if (state.focus !== previous.focus && state.marker) moveTo(map, state.marker)
        })

        /** "What's here?" at a point of the map. */
        const pick = (lngLat: maplibregl.LngLat) => {
            const { lat, lng } = lngLat.wrap()
            useMapsStore.getState().showMarker({ lat, lng, place: null })
        }
        map.on("click", (event) => pick(event.lngLat))
        // Touch: a long press does it too (a moving or second finger cancels it).
        let pressTimer: number | undefined
        const cancelPress = () => window.clearTimeout(pressTimer)
        map.on("touchstart", (event) => {
            cancelPress()
            if (event.points.length !== 1) return
            const { lngLat } = event
            pressTimer = window.setTimeout(() => pick(lngLat), LONG_PRESS_MS)
        })
        map.on("touchmove", cancelPress)
        map.on("touchend", cancelPress)
        map.on("touchcancel", cancelPress)

        // Ready once the style is in: the buttons don't need the tiles, and "load" waits for every one of them,
        // so one slow tile would keep them hidden.
        map.on("style.load", () => {
            setStatus("ready")
            applyLabelLanguage(map, language)
            if (positionRef.current) drawAccuracy(map, positionRef.current)
        })

        // Tile errors after the first load are harmless; only a failed start is reported.
        map.on("error", () => setStatus((current) => (current === "loading" ? "error" : current)))
        map.on("moveend", () => {
            useMapsStore.getState().setView(viewOf(map))
            writeUrl()
        })

        return () => {
            cancelPress()
            unsubscribe()
            map.remove()
            mapRef.current = null
            markerRef.current = null
            setStatus("loading")
        }
    }, [saved, language, container, t, i18n, readUrlView, readUrlMarker, writeUrlView])

    useEffect(() => {
        const map = mapRef.current
        if (!map || styleRef.current === style) return
        styleRef.current = style
        // No diffing, so `style.load` always fires and our layers are added again.
        map.setStyle(MAP_STYLE_URLS[style], { diff: false })
    }, [style])

    /** Marks the user's position and flies so that the accuracy circle fits. */
    const showPosition = (position: PositionT) => {
        const map = mapRef.current
        if (!map) return
        positionRef.current = position
        if (!markerRef.current) {
            const dot = document.createElement("div")
            dot.className = "size-4 rounded-full border-2 border-card bg-highlight shadow"
            markerRef.current = new maplibregl.Marker({ element: dot })
        }
        markerRef.current.setLngLat([position.lng, position.lat]).addTo(map)
        if (map.isStyleLoaded()) drawAccuracy(map, position)
        else map.once("idle", () => drawAccuracy(map, position))
        const ring = accuracyCircle(position).geometry.coordinates[0]
        const bounds = new maplibregl.LngLatBounds()
        ring.forEach(([lng, lat]) => bounds.extend([lng, lat]))
        map.fitBounds(bounds, { padding: 48, maxZoom: MY_LOCATION_MAX_ZOOM })
    }

    /** The view on screen right now (the URL lags behind by the debounce). */
    const currentView = (): MapViewT | null => (mapRef.current ? viewOf(mapRef.current) : null)

    return { status, showPosition, currentView }
}
