"use client"
import { useEffect, useMemo, useRef } from "react"
import { effectivePicks, picksFromSearch, picksToSearch } from "../lib/learning-paths"
import { useLearningPathsStore } from "../store/learning-paths-store"
import type { LearningStage } from "../types"

const NO_PICKS: Readonly<Record<string, string>> = {}

/**
 * The choices made on one learning map. A shared link (?language=python&framework=django) wins over the choices
 * saved on the device; after that, every change is saved and written back into the address, so the path can be shared.
 */
export function useLearningPath(field: string, stages: readonly LearningStage[]) {
    const ready = useLearningPathsStore((state) => state.ready)
    const saved = useLearningPathsStore((state) => state.picks[field] ?? NO_PICKS)
    const setPick = useLearningPathsStore((state) => state.setPick)
    const setPicks = useLearningPathsStore((state) => state.setPicks)
    const readAddress = useRef(false)

    useEffect(() => {
        useLearningPathsStore.getState().load()
    }, [])

    // once the saved choices are read: the address, when it holds choices, replaces them
    useEffect(() => {
        if (!ready || readAddress.current) return
        readAddress.current = true
        const fromAddress = picksFromSearch(stages, window.location.search)
        if (Object.keys(fromAddress).length > 0) setPicks(field, fromAddress)
    }, [ready, field, stages, setPicks])

    const picks = useMemo(() => (ready ? effectivePicks(stages, saved) : NO_PICKS), [ready, stages, saved])

    // the address follows the choices (without a new history entry)
    useEffect(() => {
        if (!ready || !readAddress.current) return
        const search = picksToSearch(stages, picks)
        if (search !== window.location.search) window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`)
    }, [ready, stages, picks])

    return {
        ready,
        picks,
        choose: (stage: string, id: string | null) => setPick(field, stage, id),
        reset: () => setPicks(field, {}),
    }
}
