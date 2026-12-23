"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiPauseFill, RiPlayFill, RiRestartLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Button } from "@/components/shared/shadcn-ui"
import { useReaderStore } from "../store"
import { formatClock } from "@/shared/lib/datetime"

/** Study stopwatch (start / pause, reset). Saved on this device: it goes on counting after a reload or another lesson. */
export function StudyTimer() {
    const { t } = useTranslation("languages")
    const timer = useReaderStore((state) => state.timer)
    const startTimer = useReaderStore((state) => state.startTimer)
    const stopTimer = useReaderStore((state) => state.stopTimer)
    const resetTimer = useReaderStore((state) => state.resetTimer)
    const running = timer.startedAt !== null
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        if (!running) return
        const id = setInterval(() => setNow(Date.now()), 250)
        return () => clearInterval(id)
    }, [running])

    const elapsed = timer.elapsed + (running ? Math.max(0, now - timer.startedAt!) : 0)

    return (
        <CollapsibleSideCard title={t("timer_title")} label={t("timer_title")}>
            <output
                dir="ltr"
                aria-live="off"
                className="block rounded-md border border-border bg-muted/50 py-3 text-center font-mono text-4xl tabular-nums tracking-wider"
            >
                {formatClock(elapsed, { hours: "auto", padMinutes: true })}
            </output>
            <div className="grid grid-cols-2 gap-2">
                <Button type="button" onClick={running ? stopTimer : startTimer} className="gap-1.5">
                    {running ? <RiPauseFill aria-hidden /> : <RiPlayFill aria-hidden />}
                    {t(running ? "timer_pause" : "timer_start")}
                </Button>
                <Button type="button" variant="secondary" onClick={resetTimer} disabled={elapsed === 0 && !running} className="gap-1.5">
                    <RiRestartLine aria-hidden /> {t("timer_reset")}
                </Button>
            </div>
        </CollapsibleSideCard>
    )
}
