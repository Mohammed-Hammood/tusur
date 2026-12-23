"use client"
import { useEffect, useMemo } from "react"
import { useLearningProgressStore } from "../store/learning-progress-store"

/** The learned technologies as a set, read from the device after mount, and the actions to change them. */
export function useLearningProgress() {
    const learned = useLearningProgressStore((state) => state.learned)
    const ready = useLearningProgressStore((state) => state.ready)
    const toggleLearned = useLearningProgressStore((state) => state.toggleLearned)
    const forget = useLearningProgressStore((state) => state.forget)

    useEffect(() => {
        useLearningProgressStore.getState().load()
    }, [])

    const learnedSet = useMemo(() => new Set(learned), [learned])
    return { learned: learnedSet, ready, toggleLearned, forget }
}
