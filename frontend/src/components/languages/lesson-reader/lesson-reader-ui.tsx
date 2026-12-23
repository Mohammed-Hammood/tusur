"use client"
import { Fragment, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckboxCircleFill, RiCheckLine, RiFileCopyLine, RiHistoryLine, RiPlayFill, RiRepeatOneLine, RiStopFill, RiTranslate2, RiVolumeUpLine } from "react-icons/ri"
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { PLAYBACK_RATES } from "@/shared/constants"
import { cn } from "@/shared/lib"
import type { LessonSentenceT, LessonT } from "../types"
import { useReadingPosition, useSentenceSpeech } from "../hooks"
import { stopSpeaking, textDirection } from "../lib"
import { useReaderStore } from "../store"
import { SentenceTranslation } from "./sentence-translation"
import { WordToken } from "./word-token"
import { formatClock } from "@/shared/lib/datetime"

/** How long the copy button shows its check mark. */
const COPIED_MS = 1500
/** The position is saved this often while the audio plays (and on pause / end). */
const SAVE_POSITION_MS = 5000
/** Listened seconds are added to today's activity this often. */
const SAVE_LISTENING_MS = 15000
/** "Continue from ..." is offered only after this many seconds (not for a lesson just started). */
const RESUME_FROM_S = 5

type Props = {
    lesson: LessonT
    /** language of the lesson text ("es"), for the lang attribute (fonts, screen readers, hyphenation) */
    language: string
    /** px (reader settings) */
    fontSize?: number
    /** font of the reader settings; undefined = the font of the site */
    fontFamily?: string
    /** line height of the reader settings */
    lineHeight?: number
}

/**
 * The text of a lesson with its audio:
 * - the sentence that is being played is highlighted, the play button of a sentence starts the audio there;
 * - a click on a word shows its translation and saves it to "My words" (saved words are highlighted);
 * - speed, "repeat the sentence" and auto-scroll to the sentence that is being played;
 * - the speaker button of a sentence reads it aloud with the voice of the settings (also in lessons without audio);
 * - the copy button puts the sentence in the clipboard;
 * - the translate button of a sentence asks Google Translate (from the browser) and shows the translation under it.
 * The text has the direction of the learned language (textDirection), whatever the interface language is.
 */
export function LessonReader({ lesson, language, fontSize = 18, fontFamily, lineHeight = 2 }: Props) {
    const { t } = useTranslation("languages")
    const audioRef = useRef<HTMLAudioElement>(null)
    const textRef = useRef<HTMLDivElement>(null)
    const [currentTime, setCurrentTime] = useState(-1)
    const playbackRate = useReaderStore((state) => state.settings.playbackRate)
    const autoScroll = useReaderStore((state) => state.settings.autoScroll)
    const updateSettings = useReaderStore((state) => state.updateSettings)
    // "repeat the sentence": the audio jumps back to the start of the sentence that is being played when it ends
    const [repeat, setRepeat] = useState(false)
    // read by the frame loop below (which outlives the render that started it)
    const repeatRef = useRef(repeat)
    useEffect(() => { repeatRef.current = repeat }, [repeat])
    const lastSentence = useRef<LessonSentenceT | null>(null)
    // end (s) of the sentence started by its play button: the audio stops there (or goes back to its start with "repeat");
    // null while the audio plays on (player controls, Space)
    const stopAt = useRef<number | null>(null)
    const stopFrame = useRef<number | undefined>(undefined)

    const sentences = lesson.paragraphs.flat()

    // --- where the visitor stopped ("Continue from 0:42") and the listening time of today ---
    const saveProgress = useReaderStore((state) => state.saveProgress)
    const addListening = useReaderStore((state) => state.addListening)
    const saved = useReaderStore((state) => state.progress.find((item) => item.key === `${language}|${lesson.id}`))
    const loaded = useReaderStore((state) => state.loaded)
    // read once, when the saved data is there: the saved position changes while listening, the button must not
    const [resumeAt, setResumeAt] = useState<number | null>(null)
    if (resumeAt === null && loaded) setResumeAt(saved && !saved.finished && saved.time > RESUME_FROM_S ? saved.time : 0)
    const [resumed, setResumed] = useState(false)
    const lastSave = useRef(0)
    const lastTime = useRef(0)
    const listened = useRef(0)
    const lastListeningSave = useRef(0)

    const savePosition = (time: number, finished = false) => {
        lastSave.current = Date.now()
        saveProgress({ lang: language, lessonId: lesson.id, courseId: lesson.courseId, time, sentence: 0, finished })
    }
    const flushListening = () => {
        lastListeningSave.current = Date.now()
        const seconds = listened.current
        listened.current = 0
        addListening(seconds)
    }
    // leaving the page keeps what was listened
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => () => flushListening(), [lesson.id])

    const resume = () => {
        const audio = audioRef.current
        if (!audio || !resumeAt) return
        audio.currentTime = resumeAt
        void audio.play()
        setResumed(true)
    }

    // the speed of the settings (also after the audio element is replaced by the next lesson)
    useEffect(() => {
        if (audioRef.current) audioRef.current.playbackRate = playbackRate
    }, [playbackRate, lesson.audioUrl])

    const onTimeUpdate = (audio: HTMLAudioElement) => {
        const time = audio.currentTime
        // listening time: only small steps of a playing audio (a jump / seek is not listening)
        const step = time - lastTime.current
        lastTime.current = time
        if (!audio.paused && step > 0 && step < 2) listened.current += step / audio.playbackRate
        const now = Date.now()
        if (!audio.paused && now - lastSave.current > SAVE_POSITION_MS) savePosition(time)
        if (now - lastListeningSave.current > SAVE_LISTENING_MS) flushListening()
        const previous = lastSentence.current
        if (repeat && previous?.time && time >= previous.time[1]) {
            audio.currentTime = previous.time[0]
            return
        }
        setCurrentTime(time)
        const active = sentences.find((sentence) => sentence.time && time >= sentence.time[0] && time < sentence.time[1])
        if (active && active.index !== previous?.index) {
            lastSentence.current = active
            if (autoScroll && !audio.paused) {
                textRef.current?.querySelector(`[data-sentence="${active.index}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" })
            }
        }
    }
    // sentence read aloud by the voice of the settings (not the audio of the lesson)
    const { reading, toggle: toggleReading } = useSentenceSpeech(lesson.id)
    const readSentence = (sentence: LessonSentenceT) => {
        audioRef.current?.pause()
        toggleReading(sentence.index, sentence.text, language, playbackRate)
    }

    // sentences whose translation is shown (index: unique in a lesson); the translations themselves are cached by React Query
    const [openTranslations, setOpenTranslations] = useState<ReadonlySet<number>>(new Set())

    // sentence that was just copied (its button shows a check mark for a moment)
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
    const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    const copySentence = async (sentence: LessonSentenceT) => {
        try {
            await navigator.clipboard.writeText(sentence.text)
            setCopiedIndex(sentence.index)
            clearTimeout(copyTimer.current)
            copyTimer.current = setTimeout(() => setCopiedIndex(null), COPIED_MS)
        } catch {
            // the browser refused (no permission / not a secure page): nothing was copied, the icon stays
        }
    }

    const toggleTranslation = (index: number) =>
        setOpenTranslations((current) => {
            const next = new Set(current)
            if (next.has(index)) next.delete(index)
            else next.add(index)
            return next
        })

    const stopWatching = () => {
        stopAt.current = null
        if (stopFrame.current !== undefined) cancelAnimationFrame(stopFrame.current)
        stopFrame.current = undefined
    }
    // checked every frame, not on "timeupdate" (~4 times a second): the start of the next sentence must not be heard
    const watchSentenceEnd = () => {
        const audio = audioRef.current
        const end = stopAt.current
        const sentence = lastSentence.current
        if (!audio || end === null || !sentence?.time) return stopWatching()
        if (audio.currentTime >= end) {
            if (repeatRef.current) {
                audio.currentTime = sentence.time[0]
            } else {
                // just before the end: the sentence stays highlighted
                audio.currentTime = Math.max(sentence.time[0], end - 0.05)
                audio.pause()
                return stopWatching()
            }
        }
        stopFrame.current = requestAnimationFrame(watchSentenceEnd)
    }
    useEffect(() => stopWatching, [])

    /** Plays one sentence and stops at its end; with "repeat", plays it again and again. */
    const playSentence = (sentence: LessonSentenceT) => {
        const audio = audioRef.current
        if (!audio || !sentence.time) return
        stopWatching()
        lastSentence.current = sentence
        audio.currentTime = sentence.time[0]
        stopAt.current = sentence.time[1]
        void audio.play()
        stopFrame.current = requestAnimationFrame(watchSentenceEnd)
    }

    // keyboard: Space / P play-pause, ← → previous / next sentence (in the reading direction), T translate, R repeat
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return
            const target = event.target instanceof Element ? event.target : null
            if (target?.closest("input, textarea, select, [contenteditable=true], [role=dialog], [role=listbox]")) return
            const audio = audioRef.current
            const key = event.key.toLowerCase()
            // on a focused button / link, Space keeps its own meaning (press it)
            if ((key === " " && !target?.closest("button, a")) || key === "p") {
                if (!audio) return
                event.preventDefault()
                if (audio.paused) void audio.play()
                else audio.pause()
            } else if (key === "arrowleft" || key === "arrowright") {
                const timed = sentences.filter((sentence) => sentence.time)
                if (!audio || timed.length === 0) return
                const rtl = textRef.current ? getComputedStyle(textRef.current).direction === "rtl" : false
                const forward = (key === "arrowright") !== rtl
                const at = timed.findIndex((sentence) => sentence.index === lastSentence.current?.index)
                const next = timed[Math.min(Math.max(at + (forward ? 1 : -1), 0), timed.length - 1)]
                event.preventDefault()
                playSentence(next)
            } else if (key === "t" && lastSentence.current) {
                toggleTranslation(lastSentence.current.index)
            } else if (key === "r") {
                setRepeat((value) => !value)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    })

    const isActive = (sentence: LessonSentenceT) =>
        reading !== null
            ? reading === sentence.index
            : !!sentence.time && currentTime >= sentence.time[0] && currentTime < sentence.time[1]

    const hasText = lesson.paragraphs.some((paragraph) => paragraph.length > 0)
    // without audio the position is the one of the text
    const position = useReadingPosition(lesson, language, textRef, hasText && !lesson.audioUrl)

    return (
        <div className="flex flex-col gap-4">
            {lesson.audioUrl && (
                // sticky: the player stays reachable while the text scrolls
                <div className="sticky top-[60px] z-10 rounded-lg border border-border bg-card p-2 shadow-xs">
                    <audio
                        ref={audioRef}
                        src={lesson.audioUrl}
                        controls
                        preload="metadata"
                        className="w-full"
                        onLoadedMetadata={(e) => { e.currentTarget.playbackRate = playbackRate }}
                        onTimeUpdate={(e) => onTimeUpdate(e.currentTarget)}
                        // one voice at a time
                        onPlay={stopSpeaking}
                        onPause={(e) => {
                            // playing again (player / Space) goes on through the lesson
                            stopWatching()
                            if (!e.currentTarget.ended) savePosition(e.currentTarget.currentTime)
                            flushListening()
                        }}
                        onEnded={(e) => {
                            // "repeat" also covers the last sentence of the lesson
                            const last = lastSentence.current
                            if (repeat && last?.time) {
                                e.currentTarget.currentTime = last.time[0]
                                void e.currentTarget.play()
                                return
                            }
                            setCurrentTime(-1)
                            savePosition(0, true)
                            flushListening()
                        }}
                    />
                    <div className="flex flex-wrap items-center gap-2 px-1 pt-2">
                        <Label htmlFor="reader-speed" className="text-xs text-muted-foreground">{t("audio_speed")}</Label>
                        <Select value={String(playbackRate)} onValueChange={(value) => updateSettings({ playbackRate: Number(value) })}>
                            <SelectTrigger id="reader-speed" className="h-8 w-24 border border-solid border-input text-sm" dir="ltr"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {PLAYBACK_RATES.map((rate) => <SelectItem key={rate} value={String(rate)} dir="ltr">{rate}×</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <button
                            type="button"
                            aria-pressed={repeat}
                            onClick={() => setRepeat((value) => !value)}
                            title={t("repeat_sentence_hint")}
                            className="inline-flex h-8 w-auto items-center gap-1.5 rounded-md border border-input bg-transparent px-2.5 text-sm text-inherit hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-highlight aria-pressed:bg-highlight/15 aria-pressed:text-highlight"
                        >
                            <RiRepeatOneLine aria-hidden /> {t("repeat_sentence")}
                        </button>
                        {!!resumeAt && !resumed && (
                            <button
                                type="button"
                                onClick={resume}
                                className="inline-flex h-8 w-auto items-center gap-1.5 rounded-md border border-highlight bg-highlight/10 px-2.5 text-sm text-highlight hover:bg-highlight/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <RiHistoryLine aria-hidden /> <span>{t("continue_from")} <span dir="ltr">{formatClock((resumeAt) * 1000, { hours: "auto" })}</span></span>
                            </button>
                        )}
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">{t("lesson_hint")}</p>
                {/* keyboard users only: hidden on touch screens */}
                <p className="hidden text-xs text-muted-foreground [@media(hover:hover)]:block">{t("reader_keys_hint")}</p>
            </div>

            {position.resumeAt > 0 && (
                <Button type="button" variant="outline" size="sm" className="gap-1.5 self-start" onClick={position.resume}>
                    <RiHistoryLine aria-hidden /> {t("continue_title")}
                </Button>
            )}

            {!hasText ? (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">{t("no_text")}</p>
            ) : (
                <div ref={textRef} lang={language} dir={textDirection(language)} className="flex flex-col gap-4 **:[font-size:inherit]" style={{ fontSize, fontFamily, lineHeight }}>
                    {/* `**:[font-size:inherit]`: globals.css gives every element a fixed font size (`* { font-size: var(--fontNormal) }`),
                        so the size of the reader settings must be inherited explicitly by the sentences and words */}
                    {lesson.paragraphs.map((paragraph, p) => (
                        <p key={p}>
                            {paragraph.map((sentence) => (
                                <Fragment key={sentence.index}>
                                <span
                                    data-sentence={sentence.index}
                                    className={cn("scroll-mt-40 rounded-md px-1 py-1 transition-colors [box-decoration-break:clone] [-webkit-box-decoration-break:clone]", isActive(sentence) && "bg-highlight/15 ring-1 ring-highlight/40")}
                                >
                                    {lesson.audioUrl && sentence.time && (
                                        <button
                                            type="button"
                                            onClick={() => playSentence(sentence)}
                                            title={t("play_sentence")}
                                            aria-label={t("play_sentence")}
                                            className="me-1 inline-flex size-6 translate-y-1 items-center justify-center rounded-full bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            {/* a play icon always points to the right (media convention), also in right-to-left pages */}
                                            <RiPlayFill className="size-4" aria-hidden />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => readSentence(sentence)}
                                        title={t(reading === sentence.index ? "stop_reading" : "read_sentence")}
                                        aria-label={t(reading === sentence.index ? "stop_reading" : "read_sentence")}
                                        aria-pressed={reading === sentence.index}
                                        className="me-1 inline-flex size-6 translate-y-1 items-center justify-center rounded-full bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-highlight/15 aria-pressed:text-highlight"
                                    >
                                        {reading === sentence.index
                                            ? <RiStopFill className="size-4" aria-hidden />
                                            : <RiVolumeUpLine className="size-4" aria-hidden />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleTranslation(sentence.index)}
                                        title={t(openTranslations.has(sentence.index) ? "hide_translation" : "translate_sentence")}
                                        aria-label={t(openTranslations.has(sentence.index) ? "hide_translation" : "translate_sentence")}
                                        aria-pressed={openTranslations.has(sentence.index)}
                                        className="me-1 inline-flex size-6 translate-y-1 items-center justify-center rounded-full bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-highlight/15 aria-pressed:text-highlight"
                                    >
                                        <RiTranslate2 className="size-4" aria-hidden />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => copySentence(sentence)}
                                        title={t(copiedIndex === sentence.index ? "copied" : "copy_sentence")}
                                        aria-label={t(copiedIndex === sentence.index ? "copied" : "copy_sentence")}
                                        className="me-1 inline-flex size-6 translate-y-1 items-center justify-center rounded-full bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {copiedIndex === sentence.index
                                            ? <RiCheckLine className="size-4 text-green-600" aria-hidden />
                                            : <RiFileCopyLine className="size-4" aria-hidden />}
                                    </button>
                                    {sentence.tokens.map((token, i) =>
                                        token.kind === "text" ? (
                                            <span key={i}>{token.text}</span>
                                        ) : (
                                            <WordToken
                                                key={i}
                                                text={token.text}
                                                translation={token.translation}
                                                language={language}
                                                sentence={sentence.text}
                                                lessonId={lesson.id}
                                                lessonTitle={lesson.title}
                                            />
                                        ),
                                    )}{" "}
                                </span>
                                {openTranslations.has(sentence.index) && <SentenceTranslation text={sentence.text} from={language} />}
                                </Fragment>
                            ))}
                        </p>
                    ))}
                </div>
            )}

            {hasText && !lesson.audioUrl && (
                <div className="flex justify-center border-t border-border pt-4">
                    {position.finished ? (
                        <p role="status" className="inline-flex items-center gap-1.5 font-medium">
                            <RiCheckboxCircleFill className="size-5 text-green-600" aria-hidden /> {t("lesson_finished")}
                        </p>
                    ) : (
                        <Button type="button" className="gap-1.5" onClick={position.finish}>
                            <RiCheckLine aria-hidden /> {t("lesson_finish")}
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}
