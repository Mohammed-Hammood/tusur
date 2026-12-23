"use client"
import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { timeZoneLabel } from "@/shared/lib/time-zone"
import { RiMapPin2Line } from "react-icons/ri"
import { Alert, AlertDescription, AlertTitle, Badge, Card, CardContent, CardHeader, CardTitle, Skeleton } from "@/components/shared/shadcn-ui"
import { PRAYER_NAMES, type PrayerNameT } from "../constants"
import { cn } from "@/shared/lib/cn"
import type { PrayerTimesT } from "../queries/prayer-times-query"
import { countryName } from "../filters"
import { formatDate } from "@/shared/lib/datetime"

type Props = { prayer: PrayerTimesT }

const toMinutes = (time: string): number | null => {
    const match = /(\d{1,2}):(\d{2})/.exec(time)
    return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

/** Minutes since midnight in the time zone of the city (the times from the API are in that zone). */
const minutesNow = (timeZone?: string): number => {
    try {
        const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date())
        const hour = Number(parts.find(p => p.type === "hour")?.value)
        const minute = Number(parts.find(p => p.type === "minute")?.value)
        return hour * 60 + minute
    } catch {
        const now = new Date()
        return now.getHours() * 60 + now.getMinutes()
    }
}

/** The next prayer of the day (after Isha: Fajr of tomorrow). */
function useNextPrayer(times: TimingsT | null, timeZone?: string): PrayerNameT | null {
    const [now, setNow] = useState<number | null>(null)

    useEffect(() => {
        setNow(minutesNow(timeZone))
        const id = setInterval(() => setNow(minutesNow(timeZone)), 30_000)
        return () => clearInterval(id)
    }, [timeZone])

    return useMemo(() => {
        if (!times || now === null) return null
        const next = PRAYER_NAMES.find(name => {
            const minutes = toMinutes(times[name])
            return minutes !== null && minutes > now
        })
        return next ?? PRAYER_NAMES[0]
    }, [times, now])
}

/** Center column: the place, the dates and the prayer times. */
export function PrayerTimesDisplay({ prayer }: Props) {
    const { t, i18n } = useTranslation()
    const { times, meta, hijriDate, city, country, isLoading, isError, ready } = prayer
    const next = useNextPrayer(times, meta?.timezone)

    const today = formatDate(new Date(), i18n.language, "full", { timeZone: meta?.timezone })
    const hijriMonth = hijriDate?.month ? (["ar", "fa"].includes(i18n.language) ? hijriDate.month.ar : hijriDate.month.en) : ""
    const hijri = hijriDate ? [hijriDate.day, hijriMonth, hijriDate.year].filter(Boolean).join(" ") || hijriDate.date : ""

    if (!ready || (isLoading && !times)) {
        return (
            <div className="flex flex-col gap-3" role="status" aria-busy="true" aria-live="polite">
                <span className="sr-only">{t("loading")}</span>
                <Card className="flex flex-col gap-2 bg-card p-4 text-card-foreground" aria-hidden>
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                </Card>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-hidden>
                    {Array.from({ length: PRAYER_NAMES.length }).map((_, i) => (
                        <Card key={i} className="flex flex-col gap-3 bg-card p-4 text-card-foreground">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-7 w-3/4" />
                        </Card>
                    ))}
                </div>
            </div>
        )
    }

    if (isError) {
        return (
            <Alert variant="destructive">
                <AlertTitle>{t("error_title")}</AlertTitle>
                <AlertDescription>{t("error_hint")}</AlertDescription>
            </Alert>
        )
    }

    if (!times) {
        return (
            <Card className="flex flex-col items-center gap-1 border-dashed bg-card p-10 text-center shadow-none text-card-foreground">
                <p className="text-base font-medium">{t("empty_title")}</p>
                <p className="text-sm text-muted-foreground">{t("empty_hint")}</p>
            </Card>
        )
    }

    return (
        <div className="flex flex-col gap-3">
            <Card className="flex flex-col gap-3 bg-card transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between text-card-foreground">
                <CardHeader className="min-w-0 gap-1 space-y-0 p-4">
                    <CardTitle className="flex items-center gap-1.5 text-lg leading-snug">
                        <RiMapPin2Line aria-hidden className="shrink-0" />
                        <span className="truncate">
                            {city ? t(city, { defaultValue: city, nsSeparator: false, keySeparator: false }) : ""}
                            {country ? `, ${countryName(country, i18n.language)}` : ""}
                        </span>
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">{today}</p>
                </CardHeader>
                <CardContent className="p-4 pt-0 sm:pt-4">
                    <dl className="flex flex-col gap-0.5 text-sm sm:items-end">
                        {hijri && (
                            <div className="flex gap-1.5">
                                <dt className="text-muted-foreground">{t("hijri_date")}:</dt>
                                <dd className="font-medium">{hijri}</dd>
                            </div>
                        )}
                        {meta?.timezone && (
                            <div className="flex gap-1.5">
                                <dt className="text-muted-foreground">{t("time_zone")}:</dt>
                                <dd className="font-medium" title={meta.timezone}>{timeZoneLabel(meta.timezone, t, i18n.language)}</dd>
                            </div>
                        )}
                    </dl>
                </CardContent>
            </Card>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {PRAYER_NAMES.map(name => {
                    const isNext = next === name
                    return (
                        <li key={name}>
                            <Card
                                className={cn(
                                    "flex h-full flex-col bg-card transition-shadow hover:shadow-md text-card-foreground",
                                    isNext && "ring-2 ring-primary",
                                )}
                            >
                                <CardHeader className="flex-row items-center justify-between gap-1 space-y-0 p-4 pb-1">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {t(`prayer_${name.toLowerCase()}`, { defaultValue: name })}
                                    </CardTitle>
                                    {isNext && <Badge>{t("next_prayer")}</Badge>}
                                </CardHeader>
                                <CardContent dir="ltr" className="px-4 pb-4 text-2xl font-semibold tabular-nums">
                                    {times[name]}
                                </CardContent>
                            </Card>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
