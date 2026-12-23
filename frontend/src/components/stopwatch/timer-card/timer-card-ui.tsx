"use client"
import { useTranslation } from "react-i18next"
import { RiCheckboxCircleFill, RiCloseCircleFill, RiDeleteBinLine, RiEditLine, RiHistoryLine, RiHourglassLine } from "react-icons/ri"
import { isCountdown, isFinished, type TimerT } from "@/components/stopwatch/hooks"
import { Button, Card } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import { formatClock } from "@/shared/lib/datetime"

type Props = {
    timer: TimerT
    /** Time to show: counted, or left for a countdown (a running timer is live, so the page computes it). */
    msec: number
    /** For a finished countdown (red time). */
    now: number
    isActive: boolean
    onSelect: () => void
    onToggleTotal: () => void
    onEdit: () => void
    onDelete: () => void
    onHistory: () => void
}

/** One timer of the list: click the name or the time to make it the active one. */
export function TimerCard({ timer, msec, now, isActive, onSelect, onToggleTotal, onEdit, onDelete, onHistory }: Props) {
    const { t } = useTranslation()
    const totalLabel = timer.addToTotal ? t("exclude_from_total_time") : t("add_to_total_time")

    return (
        <Card className={cn("flex flex-col bg-card text-card-foreground transition-shadow hover:shadow-md", isActive && "border-primary ring-1 ring-primary")}>
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={isActive}
                // bg/width explicit: the global `button` rule paints every button grey and fit-content
                className={cn("min-h-[38px] w-full rounded-t-lg bg-transparent p-2.5 text-start font-medium", !timer.name && "italic text-muted-foreground")}
                style={timer.name ? { color: timer.color } : undefined}
            >
                {timer.name || t("timer_unnamed")}
            </button>

            <div className="flex items-center justify-between gap-2 px-2.5 pb-2">
                <div
                    dir="ltr"
                    onClick={onSelect}
                    className={cn(
                        "flex cursor-pointer select-none items-center gap-1.5 rounded-md bg-black px-2.5 py-1 font-mono text-sm tabular-nums text-white",
                        isFinished(timer, now) && "bg-destructive"
                    )}
                >
                    {isCountdown(timer) && <RiHourglassLine className="size-3.5" aria-label={t("timer_kind_countdown")} />}
                    {formatClock(msec)}
                </div>

                <div className="flex items-center">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title={t("history")}
                        aria-label={`${t("history")} "${timer.name}"`}
                        onClick={onHistory}
                    >
                        <RiHistoryLine className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title={totalLabel}
                        aria-label={totalLabel}
                        aria-pressed={timer.addToTotal}
                        onClick={onToggleTotal}
                    >
                        {timer.addToTotal
                            ? <RiCheckboxCircleFill className="h-4 w-4 text-green-600" aria-hidden />
                            : <RiCloseCircleFill className="h-4 w-4 text-red-600" aria-hidden />}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title={`${t("delete")} "${timer.name}"`}
                        aria-label={`${t("delete")} "${timer.name}"`}
                        onClick={onDelete}
                    >
                        <RiDeleteBinLine className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title={`${t("edit")} "${timer.name}"`}
                        aria-label={`${t("edit")} "${timer.name}"`}
                        onClick={onEdit}
                    >
                        <RiEditLine className="h-4 w-4" aria-hidden />
                    </Button>
                </div>
            </div>
        </Card>
    )
}
