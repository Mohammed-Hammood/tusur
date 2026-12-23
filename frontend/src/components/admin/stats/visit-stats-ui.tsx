"use client"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { BarElement, CategoryScale, Chart, Legend, LinearScale, Tooltip, type ChartOptions } from "chart.js"
import { Bar } from "react-chartjs-2"
import { RiBarChartBoxLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { Card, Skeleton } from "@/components/shared/shadcn-ui"
import { Endpoints } from "@/shared/constants"
import { cn } from "@/shared/lib/cn"
import { formatDayMonth } from "@/shared/lib/datetime"
import { countryFlag, countryName } from "../lib"
import { fetchVisitStats, type CountT } from "../queries/visitors-api"

Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export const PERIODS = [7, 30, 90, 365] as const
/** The site's accent (--main-color in globals.css): a canvas cannot read CSS variables by itself. */
const FALLBACK_ACCENT = "#477fea"

/** "#477fea" or "rgb(12, 34, 56)" with an opacity, as rgba(): a canvas may not understand color-mix(). */
function withAlpha(color: string, alpha: number): string {
    const hex = color.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
    const rgb = hex ? hex.slice(1).map(part => parseInt(part, 16)) : color.match(/\d+(\.\d+)?/g)?.slice(0, 3).map(Number)
    return rgb && rgb.length === 3 ? `rgba(${rgb.join(", ")}, ${alpha})` : color
}

/** One "top N" list: a value and its share of the visits as a bar behind it. */
export function TopList({ title, rows, label }: { title: string; rows: CountT[]; label: (value: string) => ReactNode }) {
    const { t } = useTranslation()
    const max = Math.max(1, ...rows.map(row => row.count))
    return (
        <section className="flex flex-col gap-1.5">
            <h3 className="text-sm font-medium">{title}</h3>
            {rows.length === 0
                ? <p className="text-sm text-muted-foreground">{t("stats_no_data")}</p>
                : <ol className="flex flex-col gap-1">
                    {rows.map(row => (
                        <li key={row.value} className="relative flex items-center justify-between gap-2 overflow-hidden rounded px-2 py-1 text-sm">
                            {/* the bar: the share of the biggest row */}
                            <span aria-hidden className="absolute inset-y-0 inset-s-0 bg-highlight/15" style={{ width: `${(row.count / max) * 100}%` }} />
                            <span className="relative min-w-0 truncate">{label(row.value)}</span>
                            <span className="relative shrink-0 tabular-nums">{row.count}</span>
                        </li>
                    ))}
                </ol>}
        </section>
    )
}

export type PeriodT = (typeof PERIODS)[number]

/** The period of a statistics card: the last 7 / 30 / 90 / 365 days. */
export function PeriodPicker({ days, setDays }: { days: PeriodT; setDays: (days: PeriodT) => void }) {
    const { t } = useTranslation()
    return (
        <div role="radiogroup" aria-label={t("stats_period")} className="flex gap-1 rounded-lg border p-1 text-xs">
            {PERIODS.map(value => (
                <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={days === value}
                    onClick={() => setDays(value)}
                    className={cn(
                        "rounded-md bg-transparent px-2.5 py-1 font-medium transition-colors",
                        days === value ? "bg-highlight text-white" : "text-inherit opacity-70 hover:opacity-100",
                    )}
                >
                    {t("stats_days", { count: value })}
                </button>
            ))}
        </div>
    )
}

/** "1:05" from seconds; "42s" under a minute. */
export function formatSeconds(seconds: number): string {
    const total = Math.round(seconds)
    if (total < 60) return `${total}s`
    const hours = Math.floor(total / 3600)
    const minutes = Math.floor((total % 3600) / 60)
    const rest = String(total % 60).padStart(2, "0")
    return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`
}

/**
 * The visits of the site (admins): the period (7 / 30 / 90 / 365 days), the totals, the visits of every day and the
 * top countries, devices, browsers, systems, landing pages and sources. Texts live in admin.json.
 */
export function VisitStats() {
    const { t, i18n } = useTranslation()
    const { token, isAdmin } = useAuth()
    const [days, setDays] = useState<PeriodT>(30)
    const url = Endpoints.adminVisitStats(days)
    const { data, isLoading } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchVisitStats({ ...ctx, token }),
        enabled: isAdmin,
    })

    // the chart is drawn on a canvas: it takes the card's text color and the site's accent from the page's styles
    const card = useRef<HTMLDivElement>(null)
    const [colors, setColors] = useState({ text: "#888888", accent: FALLBACK_ACCENT })
    useLayoutEffect(() => {
        if (!card.current) return
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--main-color").trim()
        setColors({ text: getComputedStyle(card.current).color, accent: accent || FALLBACK_ACCENT })
    }, [])

    const unknown = t("unknown")
    const options: ChartOptions<"bar"> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: colors.text } } },
        scales: {
            x: { ticks: { color: colors.text, maxRotation: 0, autoSkip: true }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { color: colors.text, precision: 0 }, grid: { color: withAlpha(colors.text, 0.15) } },
        },
    }

    return (
        <Card ref={card} className="flex flex-col gap-4 bg-card p-4 text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <RiBarChartBoxLine aria-hidden /> {t("stats_title")}
                </h2>
                <PeriodPicker days={days} setDays={setDays} />
            </div>

            {isLoading || !data
                ? <div className="flex flex-col gap-3" aria-busy>
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-56 w-full" />
                </div>
                : <>
                    <dl className="grid grid-cols-3 gap-2 text-center">
                        {([["stats_visits", data.visits], ["stats_visitors", data.visitors], ["stats_new_visitors", data.new_visitors]] as const).map(([key, value]) => (
                            <div key={key} className="rounded-md border p-2">
                                <dt className="text-xs text-muted-foreground">{t(key)}</dt>
                                <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="h-56">
                        <Bar
                            options={options}
                            aria-label={t("stats_per_day")}
                            role="img"
                            data={{
                                labels: data.per_day.map(day => formatDayMonth(`${day.date}T00:00:00`, i18n.language)),
                                datasets: [
                                    { label: t("stats_visits"), data: data.per_day.map(day => day.visits), backgroundColor: colors.accent, borderRadius: 3 },
                                    { label: t("stats_new_visitors"), data: data.per_day.map(day => day.new_visitors), backgroundColor: withAlpha(colors.accent, 0.4), borderRadius: 3 },
                                ],
                            }}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TopList
                            title={t("stats_countries")}
                            rows={data.countries}
                            label={value => value ? `${countryFlag(value)} ${countryName(value, i18n.language)}` : unknown}
                        />
                        <TopList title={t("stats_devices")} rows={data.devices} label={value => value ? t(`device_${value}`) : unknown} />
                        <TopList title={t("stats_browsers")} rows={data.browsers} label={value => value || unknown} />
                        <TopList title={t("stats_systems")} rows={data.systems} label={value => value || unknown} />
                        <TopList title={t("stats_pages")} rows={data.pages} label={value => <span dir="ltr">{value || unknown}</span>} />
                        <TopList title={t("stats_sources")} rows={data.sources} label={value => value ? <span dir="ltr">{value}</span> : t("stats_direct")} />
                        <TopList title={t("stats_viewports")} rows={data.viewports} label={value => value ? t(`viewport_${value}`) : unknown} />
                        <TopList title={t("stats_pointers")} rows={data.pointers} label={value => value ? t(`pointer_${value}`) : unknown} />
                        <TopList title={t("stats_color_schemes")} rows={data.color_schemes} label={value => value ? t(`color_scheme_${value}`) : unknown} />
                        <TopList title={t("stats_site_languages")} rows={data.site_languages} label={value => <span dir="ltr">{value || unknown}</span>} />
                        <TopList title={t("stats_browser_languages")} rows={data.browser_languages} label={value => <span dir="ltr">{value || unknown}</span>} />
                    </div>

                    {/* the most seen pages and how long they stayed visible */}
                    <section className="flex flex-col gap-1.5">
                        <h3 className="text-sm font-medium">{t("stats_page_views")}</h3>
                        {data.page_views.length === 0
                            ? <p className="text-sm text-muted-foreground">{t("stats_no_data")}</p>
                            : <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="text-muted-foreground">
                                        <tr className="border-b">
                                            <th className="py-1 text-start font-normal">{t("path")}</th>
                                            <th className="py-1 text-end font-normal">{t("stats_views")}</th>
                                            <th className="py-1 text-end font-normal">{t("stats_average_time")}</th>
                                            <th className="py-1 text-end font-normal">{t("stats_total_time")}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.page_views.map(row => (
                                            <tr key={row.path} className="border-b last:border-b-0">
                                                <td className="max-w-0 truncate py-1 pe-2" dir="ltr" title={row.path}>{row.path}</td>
                                                <td className="py-1 text-end tabular-nums">{row.views}</td>
                                                <td className="py-1 text-end tabular-nums">{formatSeconds(row.average_seconds)}</td>
                                                <td className="py-1 text-end tabular-nums">{formatSeconds(row.seconds)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>}
                    </section>
                </>}
        </Card>
    )
}
