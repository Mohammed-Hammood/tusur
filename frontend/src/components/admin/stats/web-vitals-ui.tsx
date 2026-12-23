"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { RiSpeedUpLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { Card, Skeleton } from "@/components/shared/shadcn-ui"
import { Endpoints } from "@/shared/constants"
import { cn } from "@/shared/lib/cn"
import { fetchWebVitals, type VitalSummaryT } from "../queries/visitors-api"
import { PeriodPicker, type PeriodT } from "./visit-stats-ui"

const DEVICES = ["", "desktop", "mobile", "tablet"] as const

/** The limits of "good" and "poor" of web.dev (ms; CLS: a score). */
const LIMITS: Record<VitalSummaryT["name"], [number, number]> = {
    LCP: [2500, 4000],
    INP: [200, 500],
    CLS: [0.1, 0.25],
    FCP: [1800, 3000],
    TTFB: [800, 1800],
}

/** "2.4 s", "180 ms" or a CLS score ("0.05"). */
function formatVital(name: VitalSummaryT["name"], value: number): string {
    if (name === "CLS") return value.toFixed(2)
    return value >= 1000 ? `${(value / 1000).toFixed(1)} s` : `${Math.round(value)} ms`
}

function ratingClass(vital: VitalSummaryT): string {
    const [good, poor] = LIMITS[vital.name]
    if (vital.p75 <= good) return "text-green-600"
    return vital.p75 <= poor ? "text-amber-600" : "text-red-600"
}

/** The share of good / needs improvement / poor measures, as one bar. */
function RatingBar({ vital }: { vital: VitalSummaryT }) {
    const { t } = useTranslation()
    const total = Math.max(1, vital.samples)
    const parts = [
        [vital.good, "bg-green-600", "vital_good"],
        [vital.needs_improvement, "bg-amber-500", "vital_needs_improvement"],
        [vital.poor, "bg-red-600", "vital_poor"],
    ] as const
    return (
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
            {parts.map(([count, color, key]) => count > 0 && (
                <span
                    key={key}
                    className={color}
                    style={{ width: `${(count / total) * 100}%` }}
                    title={`${t(key)}: ${count}`}
                />
            ))}
        </div>
    )
}

/**
 * Core Web Vitals measured in the visitors' browsers (admins): the 75th percentile of every metric, the share of good
 * measures, and the pages with the most measures. Texts live in admin.json.
 */
export function WebVitals() {
    const { t } = useTranslation()
    const { token, isAdmin } = useAuth()
    const [days, setDays] = useState<PeriodT>(30)
    const [device, setDevice] = useState<(typeof DEVICES)[number]>("")
    const url = Endpoints.adminWebVitals(days, device)
    const { data, isLoading } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchWebVitals({ ...ctx, token }),
        enabled: isAdmin,
    })

    return (
        <Card className="flex flex-col gap-4 bg-card p-4 text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <RiSpeedUpLine aria-hidden /> {t("vitals_title")}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        aria-label={t("device")}
                        value={device}
                        onChange={event => setDevice(event.target.value as (typeof DEVICES)[number])}
                        className="h-8 rounded-md border bg-card px-2 text-xs"
                    >
                        {DEVICES.map(value => (
                            <option key={value} value={value}>{value ? t(`device_${value}`) : t("all_devices")}</option>
                        ))}
                    </select>
                    <PeriodPicker days={days} setDays={setDays} />
                </div>
            </div>

            {isLoading || !data
                ? <Skeleton className="h-24 w-full" aria-busy />
                : data.overall.every(vital => vital.samples === 0)
                    ? <p className="text-sm text-muted-foreground">{t("stats_no_data")}</p>
                    : <>
                        <p className="text-xs text-muted-foreground">{t("vitals_description")}</p>
                        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {data.overall.map(vital => (
                                <div key={vital.name} className="flex flex-col gap-1 rounded-md border p-2" title={t(`vital_${vital.name}`)}>
                                    <dt className="text-xs text-muted-foreground">{vital.name}</dt>
                                    <dd className={cn("text-xl font-semibold tabular-nums", vital.samples && ratingClass(vital))}>
                                        {vital.samples ? formatVital(vital.name, vital.p75) : "—"}
                                    </dd>
                                    <RatingBar vital={vital} />
                                    <dd className="text-xs text-muted-foreground tabular-nums">{t("vitals_samples", { count: vital.samples })}</dd>
                                </div>
                            ))}
                        </dl>

                        {data.pages.length > 0 && (
                            <section className="flex flex-col gap-1.5">
                                <h3 className="text-sm font-medium">{t("vitals_pages")}</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="text-muted-foreground">
                                            <tr className="border-b">
                                                <th className="py-1 text-start font-normal">{t("path")}</th>
                                                {data.overall.map(vital => (
                                                    <th key={vital.name} className="py-1 ps-2 text-end font-normal">{vital.name}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.pages.map(page => (
                                                <tr key={page.path} className="border-b last:border-b-0">
                                                    <td className="max-w-0 truncate py-1 pe-2" dir="ltr" title={page.path}>{page.path}</td>
                                                    {page.vitals.map(vital => (
                                                        <td key={vital.name} className={cn("py-1 ps-2 text-end tabular-nums", vital.samples && ratingClass(vital))}>
                                                            {vital.samples ? formatVital(vital.name, vital.p75) : "—"}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}
                    </>}
        </Card>
    )
}
