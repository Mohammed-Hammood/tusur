"use client"
import { useTranslation } from "react-i18next"
import { Minus, Plus } from "lucide-react"
import { Button, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { weekdayName } from "@/shared/lib/datetime"
import { CALENDAR_OFFSET_LIMIT, CALENDAR_SCHOOLS, WEEK_START_OPTIONS } from "../constants"
import { useCalendarStore } from "../store"
import type { WeekStartT } from "../types"

/** The first day of the week, and how many days each tradition starts its months before or after the table. */
export function CalendarSettingsCard() {
    const { t, i18n } = useTranslation("calendar")
    const { weekStart, sunniOffset, shiaOffset, setWeekStart, setOffset } = useCalendarStore()

    return (
        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
            <div className="flex flex-col gap-1.5">
                <span id="calendar-week-start" className="text-sm font-medium">{t("setting_week_start")}</span>
                <Tabs dir={i18n.dir()} value={String(weekStart)} onValueChange={(value) => setWeekStart(Number(value) as WeekStartT)}>
                    <TabsList aria-labelledby="calendar-week-start" className="grid w-full grid-cols-3">
                        {WEEK_START_OPTIONS.map((day) => (
                            // January 1, 2023 is a Sunday
                            <TabsTrigger key={day} value={String(day)}>{weekdayName(new Date(2023, 0, 1 + day), i18n.language, "long")}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex flex-col gap-2">
                {CALENDAR_SCHOOLS.map((school) => (
                    <OffsetStepper
                        key={school}
                        label={t(`setting_${school}_offset`)}
                        value={school === "shia" ? shiaOffset : sunniOffset}
                        onChange={(value) => setOffset(school, value)}
                    />
                ))}
                <p className="text-xs text-muted-foreground">{t("offset_hint")}</p>
            </div>
        </CollapsibleSideCard>
    )
}

type OffsetStepperProps = {
    label: string
    value: number
    onChange: (value: number) => void
}

function OffsetStepper({ label, value, onChange }: OffsetStepperProps) {
    const { t } = useTranslation("calendar")

    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-sm">{label}</span>
            <div className="flex shrink-0 items-center gap-1">
                <Button type="button" variant="outline" size="icon" className="size-8" disabled={value <= -CALENDAR_OFFSET_LIMIT} onClick={() => onChange(value - 1)} aria-label={t("offset_decrease", { label })}>
                    <Minus className="size-4" aria-hidden />
                </Button>
                <output dir="ltr" className="w-8 text-center text-sm font-semibold tabular-nums" aria-label={label}>{value > 0 ? `+${value}` : value}</output>
                <Button type="button" variant="outline" size="icon" className="size-8" disabled={value >= CALENDAR_OFFSET_LIMIT} onClick={() => onChange(value + 1)} aria-label={t("offset_increase", { label })}>
                    <Plus className="size-4" aria-hidden />
                </Button>
            </div>
        </div>
    )
}
