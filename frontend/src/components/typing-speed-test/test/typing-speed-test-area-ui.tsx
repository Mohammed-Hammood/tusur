"use client"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiFullscreenExitLine, RiFullscreenLine, RiRestartLine } from "react-icons/ri"
import { type TypingSpeedTestT } from "../hooks"
import { TYPING_RTL_LANGUAGES } from "../constants"
import { keyOf, needsShift } from "../lib"
import { Keyboard } from "../keyboard"
import { TypingSpeedTestResults } from "../results"
import { Button, Card, Skeleton } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib/cn"
import { formatClock } from "@/shared/lib/datetime"

type Props = { test: TypingSpeedTestT }

const LINE_HEIGHT = 1.8


/** The numbers of the test (time, accuracy, errors, speed), the text to type and the keyboard. */
export function TypingSpeedTestArea({ test }: Props) {
    const { t } = useTranslation()
    const { settings, chars, index, status, running, finished } = test
    const wrapper = useRef<HTMLDivElement>(null)
    const box = useRef<HTMLDivElement>(null)
    const caret = useRef<HTMLDivElement>(null)
    const [fullscreen, setFullscreen] = useState(false)
    const isCode = settings.textType === "code"
    // code is written left to right in every language, and on the English keyboard
    const rtl = !isCode && TYPING_RTL_LANGUAGES.includes(settings.language)
    const keyboardLanguage = isCode ? "english" : settings.language

    // The caret moves to the character to type; the text scrolls so its line stays the second one.
    useLayoutEffect(() => {
        const container = box.current
        const mark = caret.current
        const current = container?.querySelector<HTMLElement>("[data-current]")
        if (!container || !mark) return
        if (!current) {
            mark.style.opacity = "0"
            return
        }
        const x = rtl ? current.offsetLeft + current.offsetWidth - 2 : current.offsetLeft
        mark.style.opacity = "1"
        mark.style.height = `${current.offsetHeight}px`
        mark.style.transform = `translate(${x}px, ${current.offsetTop}px)`
        const line = current.offsetHeight || 1
        const top = Math.max(0, current.offsetTop - line)
        if (Math.abs(container.scrollTop - top) > 2) container.scrollTo({ top, behavior: "smooth" })
    }, [index, chars, rtl, settings.fontSize, settings.textLines, settings.maxWidth])

    useEffect(() => {
        const onChange = () => setFullscreen(document.fullscreenElement === wrapper.current)
        document.addEventListener("fullscreenchange", onChange)
        return () => document.removeEventListener("fullscreenchange", onChange)
    }, [])

    const toggleFullscreen = () => {
        // the browser may refuse full screen (an iframe, a setting): then nothing changes
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
        else wrapper.current?.requestFullscreen?.().catch(() => {})
    }

    const stats = [
        {
            key: settings.mode === "time" ? "stat_time" : "stat_time_spent",
            value: <span className={cn("[font-size:inherit]", running && settings.mode === "time" && test.clock < 10 && "text-red-600")}>{formatClock((test.clock) * 1000, { hours: "never" })}</span>,
        },
        { key: "stat_accuracy", value: `${test.accuracy}%` },
        { key: "stat_errors", value: <><span className="text-red-600 [font-size:inherit]">{test.incorrect}</span>/{test.correct}</> },
        { key: "stat_speed", value: `${test.wpm} ${t("wpm")}` },
    ]

    const next = test.nextChar
    const nextKey = next === null ? null : next === " " ? "space" : next === "\n" ? "enter" : keyOf(next, keyboardLanguage)
    const shift = next !== null && needsShift(next, keyboardLanguage)
    const ACTIVE = "bg-primary text-primary-foreground border-primary"

    const message = (title: string, hint?: string, action?: ReactNode) => (
        <Card className="flex flex-col items-center gap-3 bg-card p-8 text-center text-card-foreground">
            <p className="font-medium">{title}</p>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
            {action}
        </Card>
    )

    return (
        <div
            ref={wrapper}
            className="flex flex-col gap-3 [&:fullscreen]:justify-center [&:fullscreen]:overflow-auto [&:fullscreen]:bg-background [&:fullscreen]:p-6 sm:[&:fullscreen]:p-12"
        >
            <Card className="grid grid-cols-2 gap-px overflow-hidden bg-border p-0 min-[500px]:grid-cols-4" role="status" aria-label={t("stats_label")}>
                {stats.map(stat => (
                    <div key={stat.key} className="flex flex-col items-center gap-0.5 bg-card p-2.5 text-card-foreground">
                        <span className="text-xs text-muted-foreground">{t(stat.key)}</span>
                        <span className="text-lg font-semibold tabular-nums" dir="ltr">{stat.value}</span>
                    </div>
                ))}
            </Card>

            {test.needsCustomText ? (
                message(t("custom_text_missing"), t("custom_text_missing_hint"))
            ) : test.noQuotes ? (
                message(t("quotes_empty"), t("quotes_empty_hint"))
            ) : test.isError ? (
                message(t("error_title"), t("error_hint"), <Button variant="secondary" onClick={() => test.refetch()}>{t("retry")}</Button>)
            ) : test.isLoading || chars.length === 0 ? (
                <Skeleton className="h-48 w-full" />
            ) : finished ? (
                <TypingSpeedTestResults test={test} />
            ) : (
                <>
                    {test.practicing && (
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-solid border-primary/40 bg-primary/5 px-3 py-2 text-sm">
                            <span className="font-medium">{t("practice_mode")}</span>
                            <Button type="button" variant="ghost" size="sm" onClick={test.stopPractice}>{t("practice_exit")}</Button>
                        </div>
                    )}

                    <div className="relative">
                        <div
                            ref={box}
                            dir={rtl ? "rtl" : "ltr"}
                            className={cn(
                                "relative select-none overflow-hidden whitespace-pre-wrap rounded-lg border px-3 font-bold",
                                isCode && "font-mono",
                            )}
                            style={{
                                backgroundColor: settings.backgroundColor,
                                color: settings.fontColor,
                                fontSize: settings.fontSize,
                                lineHeight: LINE_HEIGHT,
                                height: `${settings.textLines * LINE_HEIGHT}em`,
                            }}
                            aria-label={t("text_label")}
                        >
                            {/* the caret: a thin line that glides to the next character (it blinks while waiting for the first key) */}
                            <div
                                ref={caret}
                                aria-hidden
                                className={cn(
                                    "pointer-events-none absolute top-0 w-0.5 rounded-full transition-transform duration-100 ease-out",
                                    status === "idle" && "animate-pulse",
                                )}
                                style={{ backgroundColor: settings.fontColor, left: 0, right: "auto" }}
                            />
                            {chars.map((item, i) => (
                                <span
                                    key={i}
                                    data-current={i === index ? "" : undefined}
                                    className={cn(
                                        // the global "* { font-size }" rule would give every span 14px, so ask for the parent's size
                                        "[font-size:inherit]",
                                        item.state === "correct" && "opacity-40",
                                        item.state === "incorrect" && "rounded-sm bg-red-500/30 text-red-600 underline decoration-1",
                                    )}
                                >
                                    {/* a line break is shown and kept: code is typed line by line */}
                                    {item.char === "\n" ? "↵\n" : item.char}
                                </span>
                            ))}
                        </div>

                        {status === "countdown" && (
                            <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/70 backdrop-blur-[2px]" role="timer" aria-live="assertive">
                                <span key={test.countdown} className="animate-in zoom-in-50 fade-in text-7xl font-bold tabular-nums duration-300">{test.countdown}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground">
                            {settings.mode === "words" && <span className="me-2 font-semibold text-foreground" dir="ltr">{t("words_progress", { done: Math.min(test.wordsDone, settings.words), total: settings.words })}</span>}
                            {t(status === "countdown" ? "typing_hint_countdown" : running ? (settings.noBackspace ? "typing_hint_no_backspace" : "typing_hint_running") : "typing_hint")}
                        </p>
                        <div className="flex gap-1">
                            <Button type="button" variant="secondary" size="sm" className="gap-1.5" onClick={toggleFullscreen} aria-pressed={fullscreen}>
                                {fullscreen ? <RiFullscreenExitLine aria-hidden /> : <RiFullscreenLine aria-hidden />} {t(fullscreen ? "focus_exit" : "focus_mode")}
                            </Button>
                            <Button type="button" variant="secondary" size="sm" className="gap-1.5" onClick={() => test.restart()}>
                                <RiRestartLine aria-hidden /> {t("restart")}
                            </Button>
                        </div>
                    </div>

                    {settings.showKeyboard && (
                        <Keyboard
                            language={keyboardLanguage}
                            withShift
                            className="pt-1"
                            look={(key, special) => {
                                if (special) return (key === "shift" ? shift : key === nextKey) ? { className: ACTIVE } : undefined
                                return key === nextKey ? { className: ACTIVE } : undefined
                            }}
                        />
                    )}
                </>
            )}
        </div>
    )
}
