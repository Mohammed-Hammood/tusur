"use client"
import { useCallback, useState } from "react"
import { GEOLOCATION_TIMEOUT_MS } from "../constants/maps-constants"
import type { GeoErrorT, PositionT } from "../types/maps-types"

/** Asks the browser for the position once per call. */
export const useGeolocation = (onSuccess: (position: PositionT) => void, onError: (error: GeoErrorT) => void) => {
    const [locating, setLocating] = useState(false)

    const locate = useCallback(() => {
        if (!navigator.geolocation) return onError("unavailable")
        setLocating(true)
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setLocating(false)
                onSuccess({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy })
            },
            (error) => {
                setLocating(false)
                if (error.code === error.PERMISSION_DENIED) onError("denied")
                else onError(error.code === error.TIMEOUT ? "timeout" : "unavailable")
            },
            { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS },
        )
    }, [onSuccess, onError])

    return { locate, locating }
}
