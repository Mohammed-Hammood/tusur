"use client"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiFullscreenExitLine, RiFullscreenLine, RiHistoryLine, RiHourglassLine, RiPauseFill, RiPlayFill, RiRestartLine } from "react-icons/ri"
import { elapsedOf, isCountdown, isFinished, shownOf, type TimerT } from "@/components/stopwatch/hooks"
import { Button, Card, CardContent, CardTitle } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { formatClock } from "@/shared/lib/datetime"

type Props = {
    timer: TimerT
    now: number
    onToggle: () => void
    onReset: () => void
    onHistory: () => void
}

/** The browser's fullscreen of `ref` (Esc leaves it too). */
function useFullscreen<T extends HTMLElement>() {
    const ref = useRef<T>(null)
    const [isFullscreen, setFullscreen] = useState(false)
    useEffect(() => {
        const update = () => setFullscreen(document.fullscreenElement === ref.current && !!ref.current)
        document.addEventListener("fullscreenchange", update)
        return () => document.removeEventListener("fullscreenchange", update)
    }, [])
    const toggle = () => {
        if (document.fullscreenElement) void document.exitFullscreen()
        else void ref.current?.requestFullscreen?.().catch(() => undefined)
    }
    const supported = typeof document !== "undefined" && !!document.fullscreenEnabled
    return { ref, isFullscreen, toggle, supported }
}

/**
 * The big clock of the active timer: Start / Stop, Reset, its history and the fullscreen (the same card as
 * the active task of the progress tracker). A countdown shows the time left and a progress bar.
 * In fullscreen, Space starts / stops. While it runs, the tab title shows the time.
 */
export function StopwatchDisplay({ timer, now, onToggle, onReset, onHistory }: Props) {
    const { t } = useTranslation()
    const { ref, isFullscreen, toggle: toggleFullscreen, supported } = useFullscreen<HTMLDivElement>()
    const countdown = isCountdown(timer)
    const finished = isFinished(timer, now)
    const running = timer.enabled
    const shown = shownOf(timer, now)
    const time = formatClock(shown)
    // a countdown shows the tenths it has left, rounded down too
    const tenths = Math.floor(shown / 100) % 10
    const progress = countdown && timer.durationMs ? Math.min(1, elapsedOf(timer, now) / timer.durationMs) : 0
    const name = timer.name || t("timer_unnamed")

    // updated when the seconds change (`time`), not on every 100 ms tick
    useEffect(() => {
        if (!running) return
        const previous = document.title
        document.title = `${countdown ? "⏳ " : ""}${time} - ${name}`
        return () => {
            document.title = previous
        }
    }, [running, countdown, time, name])

    // Space starts / stops in fullscreen (the buttons are far away there)
    useEffect(() => {
        if (!isFullscreen) return
        const onKey = (e: KeyboardEvent) => {
            if (e.code !== "Space" || e.repeat) return
            e.preventDefault()
            onToggle()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [isFullscreen, onToggle])

    return (
        <Card
            ref={ref}
            className={cn(
                "bg-card text-card-foreground",
                isFullscreen && "flex flex-col items-center justify-center gap-6 rounded-none border-0 p-6"
            )}
        >
            <CardTitle className={cn("flex items-center gap-2 wrap-break-word p-4 pb-2 text-l font-semibold leading-snug", isFullscreen && "text-3xl")}>
                <span
                    aria-hidden
                    className={cn("size-2.5 shrink-0 rounded-full", running && "animate-pulse", isFullscreen && "size-4")}
                    style={{ backgroundColor: timer.color === "inherit" ? "currentColor" : timer.color }}
                />
                <span className={cn(!timer.name && "italic text-muted-foreground")}>{name}</span>
                {countdown && <RiHourglassLine className="shrink-0 text-muted-foreground" aria-label={t("timer_kind_countdown")} />}
            </CardTitle>

            <CardContent className={cn("flex flex-col gap-3 p-4", isFullscreen && "w-full max-w-5xl gap-8")}>
                <div
                    dir="ltr"
                    className={cn(
                        "flex items-end justify-center rounded-md border border-solid border-border py-6 font-mono tabular-nums",
                        finished && "border-destructive text-destructive",
                        isFullscreen && "border-0 py-0"
                    )}
                    role="timer"
                    aria-live="off"
                >
                    <span className={cn("text-5xl font-semibold sm:text-6xl", isFullscreen && "text-[min(18vw,12rem)] leading-none sm:text-[min(18vw,12rem)]")}>
                        {time}
                    </span>
                    <span className={cn("pb-1 ps-0.5 text-xl text-red-600 sm:text-2xl", isFullscreen && "pb-[2vw] text-[min(6vw,4rem)] sm:text-[min(6vw,4rem)]")}>
                        .{tenths}
                    </span>
                </div>

                {countdown && (
                    <div className="flex flex-col gap-1">
                        <div
                            className="h-2 w-full overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(progress * 100)}
                            aria-label={t("timer_kind_countdown")}
                        >
                            <div className={cn("h-full rounded-full bg-primary transition-[width]", finished && "bg-destructive")} style={{ width: `${progress * 100}%` }} />
                        </div>
                        <p className="text-center text-xs text-muted-foreground" dir="ltr">
                            {finished ? t("countdown_finished_short") : `${formatClock(elapsedOf(timer, now))} / ${formatClock(timer.durationMs)}`}
                        </p>
                    </div>
                )}

                <div className="flex flex-wrap justify-center gap-2">
                    <Button
                        type="button"
                        size="lg"
                        variant={running ? "destructive" : "default"}
                        className="gap-2 px-8 text-base"
                        onClick={onToggle}
                    >
                        {running ? <RiPauseFill aria-hidden /> : <RiPlayFill aria-hidden />}
                        {running ? t("stop") : finished ? t("start_again") : t("start")}
                    </Button>
                    <Button type="button" size="lg" variant="secondary" className="gap-2 px-8 text-base" onClick={onReset}>
                        <RiRestartLine aria-hidden /> {t("reset_time")}
                    </Button>
                    {!isFullscreen && (
                        <Button type="button" size="lg" variant="outline" className="gap-2" onClick={onHistory} title={t("history")}>
                            <RiHistoryLine aria-hidden /> <span className="max-sm:sr-only">{t("history")}</span>
                        </Button>
                    )}
                    {supported && (
                        <Button
                            type="button"
                            size="lg"
                            variant="outline"
                            onClick={toggleFullscreen}
                            title={t(isFullscreen ? "exit_fullscreen" : "fullscreen")}
                            aria-label={t(isFullscreen ? "exit_fullscreen" : "fullscreen")}
                        >
                            {isFullscreen ? <RiFullscreenExitLine aria-hidden /> : <RiFullscreenLine aria-hidden />}
                        </Button>
                    )}
                </div>
                {isFullscreen && <p className="text-center text-sm text-muted-foreground">{t("fullscreen_hint")}</p>}
            </CardContent>
        </Card>
    )
}
