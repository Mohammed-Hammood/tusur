"use client"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Pin, PinOff } from "lucide-react"
import { Button, Card, CardContent, CardTitle } from "@/components/shared/shadcn-ui"
import { useTaskTimer } from "@/components/progress-tracker/hooks"
import { cn, getTime } from "@/shared/lib";
import { TaskTypes } from "@/shared/types";

type Props = {
    activeTask: TaskTypes
    handleEnabledTask: () => void
    setResetTimerModal: (value: boolean) => void
    /** Shows the Pin button: the timer then floats on every page. */
    onPin?: () => void
    pinned?: boolean
    /** The browser tab shows the time of the timer (off when another card owns the title). */
    updateTitle?: boolean
    /** A stopped timer cannot be started (its tracker is completed or closed); a running one can still be stopped. */
    startDisabled?: boolean
    className?: string
}

/**
 * Big digital timer (hours : minutes : seconds . tenths).
 * The spans ask for the size of the parent: the global "* { font-size }" rule would give them 14px.
 */
export function TimerDigits({ milliseconds, className }: { milliseconds: number; className?: string }) {
    const time = getTime(milliseconds)
    return (
        <div className={cn("flex items-baseline justify-center rounded-md border p-3 font-mono text-3xl [direction:ltr]", className)}>
            <span className="[font-size:inherit]">{time.allHours}:{time.minutes}:{time.seconds}</span>
            <span className="text-[0.6em] text-red-600">.{time.milliseconds.slice(-3, -2)}</span>
        </div>
    )
}

export const ActiveTaskCard = ({
    activeTask,
    setResetTimerModal,
    handleEnabledTask,
    onPin,
    pinned = false,
    updateTitle = true,
    startDisabled = false,
    className,
}: Props) => {
    const { t } = useTranslation()
    const milliseconds = useTaskTimer(activeTask)

    // The title shows the time of the running timer, so it is updated when the seconds change
    // (not on every 100 ms tick).
    const { enabled } = activeTask
    const { allHours, minutes, seconds } = getTime(milliseconds)

    useEffect(() => {
        if (!updateTitle) return
        document.title = enabled
            ? `${allHours} : ${minutes} : ${seconds} - ${t("stopwatch")}`
            : t("stopwatch")
    }, [updateTitle, enabled, allHours, minutes, seconds, t])

    return (
        <Card className={cn("bg-card text-card-foreground", className)}>
            <div className="flex items-start gap-2 p-4 pb-2">
                <CardTitle className="min-w-0 flex-1 wrap-break-word text-l font-semibold leading-snug">{activeTask.title}</CardTitle>
                {onPin && (
                    <Button
                        size="icon"
                        variant={pinned ? "secondary" : "ghost"}
                        className="size-8 shrink-0"
                        onClick={onPin}
                        title={pinned ? t("unpin_timer") : t("pin_timer")}
                        aria-label={pinned ? t("unpin_timer") : t("pin_timer")}
                        aria-pressed={pinned}
                    >
                        {pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                    </Button>
                )}
            </div>
            <CardContent className="flex flex-col gap-3 p-4">
                <TimerDigits milliseconds={milliseconds} className="p-2 text-[30px]" />
                <div className="flex justify-center gap-2">
                    <Button size="lg" className="px-8 text-base" onClick={handleEnabledTask} disabled={startDisabled && !activeTask.enabled}>
                        {activeTask.enabled ? t("stop") : t("start")}
                    </Button>
                    <Button size="lg" variant="destructive" className="px-8 text-base" onClick={() => setResetTimerModal(true)}>
                        {t("reset_time")}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
