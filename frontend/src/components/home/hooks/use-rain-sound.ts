"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store"
import { createRain, fadeRain, RAIN_FADE_S, type Rain } from "../lib/rain-sound"
import { useHomeStore } from "../store"

/** Clicks on an element with this attribute are left to the toggle (they must not also start the rain). */
export const RAIN_TOGGLE_ATTR = "data-rain-toggle"

/**
 * The rain sound of the home page. Off until the visitor turns it on; the choice is saved on the device.
 * When it was left on, it starts at the visitor's first click or key press (browsers block sound before that).
 * It pauses while the tab is hidden and stops when the page is left.
 */
export function useRainSound() {
    const rain = useRef<Promise<Rain> | null>(null)
    /** What the visitor wants now: the file may still be loading when they turn it off again. */
    const wanted = useRef(false)
    const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const [playing, setPlaying] = useState(false)

    const start = useCallback(() => {
        wanted.current = true
        clearTimeout(stopTimer.current)
        setPlaying(true)
        // the AudioContext is created here, inside the click
        rain.current ??= createRain()
        rain.current.then(current => {
            if (!wanted.current) return
            void current.context.resume()
            fadeRain(current, true)
        }).catch(() => {
            // the file could not be loaded: back to "off", try again on the next click
            rain.current = null
            wanted.current = false
            setPlaying(false)
        })
    }, [])

    const stop = useCallback(() => {
        wanted.current = false
        setPlaying(false)
        void rain.current?.then(current => {
            fadeRain(current, false)
            // after the fade, stop the audio work completely
            clearTimeout(stopTimer.current)
            stopTimer.current = setTimeout(() => {
                if (!wanted.current) void current.context.suspend()
            }, RAIN_FADE_S * 1000)
        }).catch(() => {})
    }, [])

    const toggle = useCallback(() => {
        const on = !playing
        if (on) start()
        else stop()
        useHomeStore.getState().setRainSound(on)
    }, [playing, start, stop])

    // left on last time: start at the first click or key press anywhere (except on the toggle itself)
    useEffect(() => {
        let cancelled = false
        const onGesture = (event: Event) => {
            if ((event.target as Element | null)?.closest?.(`[${RAIN_TOGGLE_ATTR}]`)) return
            start()
            remove()
        }
        const remove = () => {
            document.removeEventListener("pointerdown", onGesture)
            document.removeEventListener("keydown", onGesture)
        }
        void loadSavedData(useHomeStore).then(() => {
            if (cancelled || !useHomeStore.getState().rainSound) return
            document.addEventListener("pointerdown", onGesture)
            document.addEventListener("keydown", onGesture)
        })
        return () => {
            cancelled = true
            remove()
        }
    }, [start])

    // silent while the tab is hidden
    useEffect(() => {
        const onVisibility = () => {
            if (!playing) return
            void rain.current?.then(({ context }) => (document.hidden ? context.suspend() : context.resume())).catch(() => {})
        }
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [playing])

    // leaving the home page
    useEffect(() => () => {
        wanted.current = false
        clearTimeout(stopTimer.current)
        void rain.current?.then(({ context }) => context.close()).catch(() => {})
        rain.current = null
    }, [])

    return { playing, toggle }
}
