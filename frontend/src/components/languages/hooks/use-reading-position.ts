"use client"
import { useEffect, useState, type RefObject } from "react"
import { useReaderStore } from "../store"
import type { LessonT } from "../types"

/** The position is saved this long after the last scroll. */
const SAVE_DELAY_MS = 800
/** A sentence that ends above this height (px) is not read any more: about where "Continue reading" scrolls to (scroll-mt-40). */
const HEADER_PX = 150

/** Index of the first sentence of the text that is still on the screen. */
const sentenceOnTop = (text: HTMLElement): number => {
    for (const element of text.querySelectorAll<HTMLElement>("[data-sentence]")) {
        if (element.getBoundingClientRect().bottom > HEADER_PX) return Number(element.dataset.sentence)
    }
    return 0
}

/**
 * Where the visitor is in a lesson without audio: the sentence on top of the screen, saved while they scroll
 * ("Continue reading"), and whether they finished it (they say so with a button: a short lesson is on the screen at once).
 * `enabled` is false for a lesson with audio: its position is the one of the audio.
 */
export function useReadingPosition(lesson: LessonT, language: string, textRef: RefObject<HTMLElement | null>, enabled: boolean) {
    const loaded = useReaderStore((state) => state.loaded)
    const saveProgress = useReaderStore((state) => state.saveProgress)
    const saved = useReaderStore((state) => state.progress.find((item) => item.key === `${language}|${lesson.id}`))
    const finished = !!saved?.finished
    // read once, when the saved data is there: the saved position changes while scrolling, the button must not
    const [resumeAt, setResumeAt] = useState<number | null>(null)
    if (resumeAt === null && loaded) setResumeAt(saved && !saved.finished ? saved.sentence : 0)

    const save = (sentence: number, done: boolean) =>
        saveProgress({ lang: language, lessonId: lesson.id, courseId: lesson.courseId, time: 0, sentence, finished: done })

    useEffect(() => {
        if (!enabled || !loaded || finished) return
        let timer: ReturnType<typeof setTimeout> | undefined
        let last = 0
        const onScroll = () => {
            clearTimeout(timer)
            timer = setTimeout(() => {
                const sentence = textRef.current ? sentenceOnTop(textRef.current) : 0
                // while "Continue reading" is offered, looking at the start does not lose the saved position
                if (sentence === last || sentence < (resumeAt ?? 0)) return
                last = sentence
                saveProgress({ lang: language, lessonId: lesson.id, courseId: lesson.courseId, time: 0, sentence, finished: false })
            }, SAVE_DELAY_MS)
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => {
            clearTimeout(timer)
            window.removeEventListener("scroll", onScroll)
        }
    }, [enabled, loaded, finished, resumeAt, language, lesson.id, lesson.courseId, saveProgress, textRef])

    return {
        finished,
        finish: () => save(0, true),
        /** The sentence to go on from; 0: nothing to offer. */
        resumeAt: enabled ? resumeAt ?? 0 : 0,
        resume: () => {
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            textRef.current?.querySelector(`[data-sentence="${resumeAt}"]`)?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" })
            setResumeAt(0)
        },
    }
}
