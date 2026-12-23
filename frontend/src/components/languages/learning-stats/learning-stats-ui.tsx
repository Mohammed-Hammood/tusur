"use client"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { RiFireLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { cn } from "@/shared/lib"
import { currentStreak, lastDays } from "../lib"
import { useReaderStore } from "../store"
import { weekdayName } from "@/shared/lib/datetime"

/** Streak, what was done today and the minutes listened in the last 7 days (saved on this device). */
export function LearningStats() {
    const { t, i18n } = useTranslation("languages")
    const activity = useReaderStore((state) => state.activity)

    const { streak, today, week, maxMinutes } = useMemo(() => {
        const week = lastDays(activity, 7)
        return {
            streak: currentStreak(activity),
            today: week[week.length - 1],
            week,
            maxMinutes: Math.max(1, ...week.map((day) => Math.round(day.seconds / 60))),
        }
    }, [activity])

    const dayName = (date: string) => weekdayName(`${date}T12:00:00`, i18n.language, "narrow")
    const tiles: [string, number][] = [
        ["stats_lessons", today.lessons.length],
        ["stats_minutes", Math.round(today.seconds / 60)],
        ["stats_words", today.words],
        ["stats_reviews", today.reviews],
    ]

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiFireLine className={cn(streak > 0 && "text-orange-500")} aria-hidden /> {t("stats_title")} · {t("stats_streak", { count: streak })}</span>}
            label={t("stats_title")}
        >
            <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("stats_today")}</p>
                <dl className="grid grid-cols-4 gap-1.5 text-center">
                    {tiles.map(([key, value]) => (
                        <div key={key} className="rounded-md bg-muted px-1 py-2">
                            <dd className="text-lg font-bold tabular-nums">{value}</dd>
                            <dt className="text-[11px] leading-tight text-muted-foreground">{t(key)}</dt>
                        </div>
                    ))}
                </dl>
            </div>
            <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("stats_week")}</p>
                {/* minutes listened per day, oldest -> today (in the reading direction) */}
                <ol className="flex h-24 items-end gap-1.5" aria-label={t("stats_week")}>
                    {week.map((day) => {
                        const minutes = Math.round(day.seconds / 60)
                        return (
                            <li key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${day.date}: ${t("stats_minutes_count", { count: minutes })}`}>
                                <span className="text-[10px] tabular-nums text-muted-foreground">{minutes || ""}</span>
                                <span
                                    className={cn("w-full rounded-t bg-primary/70", day.lessons.length + day.words + day.reviews + minutes === 0 && "bg-muted")}
                                    style={{ height: `${Math.max(4, (minutes / maxMinutes) * 64)}px` }}
                                />
                                <span className="text-[11px] text-muted-foreground">{dayName(day.date)}</span>
                            </li>
                        )
                    })}
                </ol>
            </div>
        </CollapsibleSideCard>
    )
}
