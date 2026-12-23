"use client"
import { useEffect, useState } from "react"
import { speak, stopSpeaking } from "../lib"
import { useReaderStore } from "../store"

/**
 * Reads whole sentences aloud with the voice of the settings; a second click on the same sentence stops it.
 * `scope` is what the sentences belong to (a lesson, a card): the reading stops when it changes or leaves the page.
 */
export function useSentenceSpeech(scope: string | number | undefined) {
    const voiceSource = useReaderStore((state) => state.settings.voiceSource)
    // the sentence that is being read
    const [reading, setReading] = useState<number | null>(null)

    useEffect(() => stopSpeaking, [scope])

    const toggle = (index: number, text: string, language: string, rate?: number) => {
        // the previous reading ends first: its onEnd must not unmark this one
        stopSpeaking()
        if (reading === index) return
        setReading(index)
        speak(text, language, { source: voiceSource, rate, onEnd: () => setReading(null) })
    }

    return { reading, toggle }
}
