"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiRefreshLine, RiStopFill, RiVolumeUpLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import type { SavedWordT } from "@/shared/types"
import { useSentenceSpeech } from "../hooks"
import { canSpeak, isDue, speak, textDirection } from "../lib"
import { useReaderStore } from "../store"

/** The word in bold inside its sentence (the context of the card). */
function SentenceWithWord({ sentence, word, lang }: { sentence: string; word: string; lang: string }) {
    const at = sentence.toLowerCase().indexOf(word.toLowerCase())
    if (at < 0) return <span lang={lang} dir={textDirection(lang)}>{sentence}</span>
    return (
        <span lang={lang} dir={textDirection(lang)}>
            {sentence.slice(0, at)}<strong className="text-foreground">{sentence.slice(at, at + word.length)}</strong>{sentence.slice(at + word.length)}
        </span>
    )
}

/**
 * Flashcards of "My words" for one learned language: the word first, then (after "Show answer") its translation
 * and sentence; "I know it" moves it to a longer wait, "Again" shows it once more at the end of the round.
 * Keys: Space / Enter = show answer, 1 = Again, 2 = I know it.
 */
export function Flashcards({ lang }: { lang: string }) {
    const { t, i18n } = useTranslation("languages")
    // who reads the word aloud (reader settings)
    const voiceSource = useReaderStore((state) => state.settings.voiceSource)
    const words = useReaderStore((state) => state.words)
    const loaded = useReaderStore((state) => state.loaded)
    const reviewWord = useReaderStore((state) => state.reviewWord)

    // the round: keys fixed when it starts (reviewing changes the due dates, the round must not jump)
    const [round, setRound] = useState<string[] | null>(null)
    const [position, setPosition] = useState(0)
    const [revealed, setRevealed] = useState(false)
    const [result, setResult] = useState({ known: 0, again: 0 })

    const ofLanguage = useMemo(() => words.filter((word) => word.lang === lang), [words, lang])
    const due = useMemo(() => ofLanguage.filter((word) => isDue(word.due)).sort((a, b) => a.due.localeCompare(b.due)), [ofLanguage])

    const start = (list: SavedWordT[]) => {
        setRound(list.map((word) => word.key))
        setPosition(0)
        setRevealed(false)
        setResult({ known: 0, again: 0 })
    }

    const current = round ? ofLanguage.find((word) => word.key === round[position]) : undefined
    // the sentence of the card, read aloud (0: a card has one sentence)
    const { reading, toggle: toggleReading } = useSentenceSpeech(current?.key)
    const finished = !!round && position >= round.length

    const answer = (known: boolean) => {
        if (!current || !round) return
        reviewWord(current.key, known)
        setResult((value) => (known ? { ...value, known: value.known + 1 } : { ...value, again: value.again + 1 }))
        // a missed word comes back at the end of the round
        if (!known) setRound([...round, current.key])
        setPosition((value) => value + 1)
        setRevealed(false)
    }

    useEffect(() => {
        if (!current) return
        const onKey = (event: KeyboardEvent) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return
            if (!revealed && (event.key === " " || event.key === "Enter")) {
                event.preventDefault()
                setRevealed(true)
            } else if (revealed && event.key === "1") answer(false)
            else if (revealed && event.key === "2") answer(true)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    })

    const panel = "flex flex-col items-center gap-4 rounded-lg border border-border bg-card p-6 text-center text-card-foreground"

    if (!loaded) return null

    if (ofLanguage.length === 0) {
        return (
            <div className={panel}>
                <p className="font-medium">{t("review_no_words")}</p>
                <p className="text-sm text-muted-foreground">{t("my_words_empty_hint")}</p>
                <Button asChild variant="secondary"><Link href={AppRoutes.languages}>{t("all_courses")}</Link></Button>
            </div>
        )
    }

    if (!round || finished) {
        return (
            <div className={panel}>
                {finished ? (
                    <>
                        <RiCheckLine className="size-10 text-green-600" aria-hidden />
                        <p className="text-lg font-semibold">{t("review_done")}</p>
                        <p className="text-sm text-muted-foreground">{t("review_result", { known: result.known, again: result.again })}</p>
                    </>
                ) : (
                    <p className="text-lg font-semibold">{t("review_due", { count: due.length })}</p>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                    {due.length > 0 && <Button onClick={() => start(due)}>{t("review_start", { count: due.length })}</Button>}
                    <Button variant={due.length > 0 ? "outline" : "default"} className="gap-1.5" onClick={() => start(ofLanguage)}>
                        <RiRefreshLine aria-hidden /> {t("review_all", { count: ofLanguage.length })}
                    </Button>
                </div>
            </div>
        )
    }

    if (!current) {
        // the word was removed during the round: skip it
        setPosition((value) => value + 1)
        return null
    }

    return (
        <div className={panel} aria-live="polite">
            <p className="text-xs tabular-nums text-muted-foreground" dir="ltr">{position + 1} / {round.length}</p>
            <div className="flex items-center gap-2">
                <p lang={lang} dir={textDirection(lang)} className="text-3xl font-bold">{current.text}</p>
                {canSpeak() && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => speak(current.text, lang, { source: voiceSource })} title={t("pronounce")} aria-label={`${t("pronounce")}: ${current.text}`}>
                        <RiVolumeUpLine className="size-5" aria-hidden />
                    </Button>
                )}
            </div>

            {revealed ? (
                <>
                    <p dir={i18n.dir(i18n.language)} className="text-xl text-primary">{current.translation || t("no_translation")}</p>
                    <p className="max-w-prose text-sm italic text-muted-foreground">
                        <SentenceWithWord sentence={current.sentence} word={current.text} lang={lang} />
                        {canSpeak() && current.sentence && (
                            <Button type="button" variant="ghost" size="icon" className="ms-1 size-7 align-middle" onClick={() => toggleReading(0, current.sentence, lang)} title={t(reading === 0 ? "stop_reading" : "read_sentence")} aria-label={t(reading === 0 ? "stop_reading" : "read_sentence")} aria-pressed={reading === 0}>
                                {reading === 0 ? <RiStopFill aria-hidden /> : <RiVolumeUpLine aria-hidden />}
                            </Button>
                        )}
                    </p>
                    <p lang={lang} className="text-xs text-muted-foreground" dir={textDirection(lang)}>{current.lessonTitle}</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <Button variant="outline" className="min-w-32" onClick={() => answer(false)}>{t("review_again")} <kbd className="ms-1 text-xs opacity-60">1</kbd></Button>
                        <Button className="min-w-32" onClick={() => answer(true)}>{t("review_known")} <kbd className="ms-1 text-xs opacity-60">2</kbd></Button>
                    </div>
                </>
            ) : (
                <Button className="min-w-40" onClick={() => setRevealed(true)}>{t("review_show")}</Button>
            )}
        </div>
    )
}
