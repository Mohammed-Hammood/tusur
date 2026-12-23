"use client"
import { useTranslation } from "react-i18next"
import { RiFireLine, RiFocus3Line } from "react-icons/ri"
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib/cn"
import { type TypingSpeedTestT } from "../hooks"
import { TYPING_DAILY_GOALS } from "../constants"
import { goalStreak, lastDays, secondsOn } from "../lib"
import { formatDate, weekdayName } from "@/shared/lib/datetime"

type Props = { test: TypingSpeedTestT }

const WEEK = 7

/** Daily practice goal: today's progress, the streak of days with the goal reached and the last week. */
export function TypingDailyGoal({ test }: Props) {
    const { t, i18n } = useTranslation()
    const { settings, activity, ready } = test
    const dir = i18n.dir(i18n.language)
    const goalSeconds = settings.dailyGoal * 60
    const today = new Date()
    const todaySeconds = secondsOn(activity, today)
    const streak = goalStreak(activity, goalSeconds, today)
    const week = lastDays(activity, WEEK, today)
    const percent = goalSeconds ? Math.min(100, Math.round((todaySeconds / goalSeconds) * 100)) : 0
    const dayName = (date: Date) => weekdayName(date, i18n.language, "narrow")
    const minutes = (seconds: number) => Math.floor(seconds / 60)

    return (
        <CollapsibleSideCard
            label={t("goal_title")}
            title={<span className="flex items-center gap-2"><RiFocus3Line aria-hidden /> {t("goal_title")}</span>}
        >
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="typing-goal">{t("goal_label")}</Label>
                <Select dir={dir} disabled={!ready} value={String(settings.dailyGoal)} onValueChange={value => test.updateSettings({ dailyGoal: Number(value) })}>
                    <SelectTrigger id="typing-goal" className="w-full border border-solid border-input"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {TYPING_DAILY_GOALS.map(goal => (
                            <SelectItem key={goal} value={String(goal)}>{goal ? t("goal_minutes", { minutes: goal }) : t("goal_off")}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {goalSeconds > 0 ? (
                <>
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="font-medium">{t("goal_today", { done: `${minutes(todaySeconds)}:${String(todaySeconds % 60).padStart(2, "0")}`, goal: settings.dailyGoal })}</span>
                            <span className="text-xs text-muted-foreground tabular-nums" dir="ltr">{percent}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={t("goal_title")}>
                            <div className={cn("h-full rounded-full transition-[width]", percent >= 100 ? "bg-green-600" : "bg-primary")} style={{ width: `${percent}%` }} />
                        </div>
                        {percent >= 100 && <p className="text-xs font-medium text-green-700 dark:text-green-400">{t("goal_done")}</p>}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <span className={cn("flex items-center gap-1.5 text-sm font-semibold", streak > 0 ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground")}>
                            <RiFireLine aria-hidden /> {t("goal_streak", { count: streak })}
                        </span>
                        {/* the last 7 days: full = goal reached, ring = some practice, empty = none */}
                        <ol className="flex gap-1.5" aria-label={t("goal_week")}>
                            {week.map(({ date, seconds }) => {
                                const reached = seconds >= goalSeconds
                                return (
                                    <li key={date.toDateString()} className="flex flex-col items-center gap-0.5" title={`${formatDate(date, i18n.language, "short")}: ${t("goal_minutes", { minutes: minutes(seconds) })}`}>
                                        <span
                                            className={cn(
                                                "size-3.5 rounded-full border-2 border-solid",
                                                reached ? "border-green-600 bg-green-600" : seconds > 0 ? "border-primary bg-transparent" : "border-border bg-transparent",
                                            )}
                                        />
                                        <span className="text-[9px] text-muted-foreground">{dayName(date)}</span>
                                        <span className="sr-only">{t(reached ? "goal_day_reached" : seconds > 0 ? "goal_day_some" : "goal_day_none")}</span>
                                    </li>
                                )
                            })}
                        </ol>
                    </div>
                </>
            ) : (
                <p className="text-xs text-muted-foreground">{t("goal_hint")}</p>
            )}
        </CollapsibleSideCard>
    )
}
