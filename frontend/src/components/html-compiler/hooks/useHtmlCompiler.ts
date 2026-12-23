"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import { loadSavedData } from "@/shared/lib/persisted-store";
import type { HtmlCompilerThemeT } from "@/shared/types";
import { HTML_COMPILER_FONT_SIZE_MAX, HTML_COMPILER_FONT_SIZE_MIN, HTML_COMPILER_SPLIT_MAX, HTML_COMPILER_SPLIT_MIN } from "../constants";
import { HTML_COMPILER_DEFAULTS, useHtmlCompilerStore } from "../store";
import type { HtmlCompilerOrientationT } from "../types";

/** The code is saved this long after the last key, so typing doesn't write to the storage on every key. */
const SAVE_DELAY = 400
/** With "instant execution" the result is refreshed this long after the last key. */
const INSTANT_RUN_DELAY = 500
/** Below this width the editor and the result are always stacked. */
const NARROW_SCREEN_QUERY = "(max-width: 800px)"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * State of the HTML compiler page.
 * The code, theme, font size, layout and split are saved in the browser (`useHtmlCompilerStore`), so they are read
 * after the page is mounted (`ready`) and the server and client markup match.
 *
 * `code` is what is in the editor, `runCode` is what the result frame shows (they differ until the code is run).
 */
export function useHtmlCompiler() {
    const [ready, setReady] = useState(false)
    const [code, setCodeState] = useState("")
    const [runCode, setRunCode] = useState("")
    const [runKey, setRunKey] = useState(0)
    const [theme, setThemeState] = useState<HtmlCompilerThemeT>("light")
    const [fontSize, setFontSizeState] = useState(16)
    const [orientation, setOrientationState] = useState<HtmlCompilerOrientationT>("desktop")
    const [splitRatio, setSplitRatioState] = useState(50)
    const [instantRun, setInstantRunState] = useState(false)
    const [isNarrow, setIsNarrow] = useState(false)

    const pendingCode = useRef<string | null>(null)
    const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        void loadSavedData(useHtmlCompilerStore).then(() => {
            const settings = useHtmlCompilerStore.getState()
            setCodeState(settings.code)
            setRunCode(settings.code)
            setThemeState(settings.theme)
            setFontSizeState(settings.fontSize)
            setOrientationState(settings.orientation)
            setSplitRatioState(settings.splitRatio)
            setInstantRunState(settings.instantRun)
            setReady(true)
        })
    }, [])

    useEffect(() => {
        const query = window.matchMedia(NARROW_SCREEN_QUERY)
        const update = () => setIsNarrow(query.matches)
        update()
        query.addEventListener("change", update)
        return () => query.removeEventListener("change", update)
    }, [])

    /** Writes the code that is waiting for the delay. */
    const flushCode = useCallback(() => {
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = null
        if (pendingCode.current !== null) {
            useHtmlCompilerStore.getState().update({ code: pendingCode.current })
            pendingCode.current = null
        }
    }, [])

    // do not lose the last keys when the visitor leaves the page
    useEffect(() => {
        window.addEventListener("pagehide", flushCode)
        return () => {
            window.removeEventListener("pagehide", flushCode)
            flushCode()
        }
    }, [flushCode])

    const setCode = useCallback((value: string) => {
        setCodeState(value)
        pendingCode.current = value
        if (saveTimer.current) clearTimeout(saveTimer.current)
        saveTimer.current = setTimeout(flushCode, SAVE_DELAY)
    }, [flushCode])

    /** Shows the result of the code in the editor. Running again reloads the frame, even if the code is the same. */
    const run = useCallback(() => {
        setRunCode(code)
        setRunKey(key => key + 1)
    }, [code])

    // "instant execution": the result follows the code
    useEffect(() => {
        if (!ready || !instantRun || code === runCode) return
        const timer = setTimeout(() => setRunCode(code), INSTANT_RUN_DELAY)
        return () => clearTimeout(timer)
    }, [ready, instantRun, code, runCode])

    const setInstantRun = (value: boolean) => {
        setInstantRunState(value)
        useHtmlCompilerStore.getState().update({ instantRun: value })
        if (value) setRunCode(code)
    }

    const setTheme = (value: HtmlCompilerThemeT) => {
        setThemeState(value)
        useHtmlCompilerStore.getState().update({ theme: value })
    }

    const setFontSize = (value: number) => {
        const next = clamp(Math.round(value), HTML_COMPILER_FONT_SIZE_MIN, HTML_COMPILER_FONT_SIZE_MAX)
        setFontSizeState(next)
        useHtmlCompilerStore.getState().update({ fontSize: next })
    }

    const setOrientation = (value: HtmlCompilerOrientationT) => {
        setOrientationState(value)
        useHtmlCompilerStore.getState().update({ orientation: value })
    }

    /** Follows the mouse while the divider is dragged (nothing is saved yet). */
    const previewSplitRatio = useCallback((value: number) => {
        setSplitRatioState(clamp(value, HTML_COMPILER_SPLIT_MIN, HTML_COMPILER_SPLIT_MAX))
    }, [])

    /** Called when the divider is let go: the split is saved. */
    const saveSplitRatio = useCallback((value: number) => {
        const next = clamp(value, HTML_COMPILER_SPLIT_MIN, HTML_COMPILER_SPLIT_MAX)
        setSplitRatioState(next)
        useHtmlCompilerStore.getState().update({ splitRatio: next })
    }, [])

    const resetSplitRatio = useCallback(() => {
        useHtmlCompilerStore.getState().update({ splitRatio: HTML_COMPILER_DEFAULTS.splitRatio })
        setSplitRatioState(HTML_COMPILER_DEFAULTS.splitRatio)
    }, [])

    return {
        ready,
        code,
        setCode,
        runCode,
        runKey,
        run,
        instantRun,
        setInstantRun,
        theme,
        setTheme,
        fontSize,
        setFontSize,
        canDecreaseFont: fontSize > HTML_COMPILER_FONT_SIZE_MIN,
        canIncreaseFont: fontSize < HTML_COMPILER_FONT_SIZE_MAX,
        orientation,
        setOrientation,
        /** Editor above the result: chosen by the visitor, and always on a narrow screen. */
        stacked: orientation === "mobile" || isNarrow,
        isNarrow,
        splitRatio,
        previewSplitRatio,
        saveSplitRatio,
        resetSplitRatio,
    }
}
