"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiDownloadLine, RiErrorWarningLine, RiEyeLine, RiGitForkLine, RiHistoryLine, RiBugLine, RiRefreshLine, RiStarLine } from "react-icons/ri"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { REPOSITORY_PLATFORM_NAMES, SECTION_CLASS } from "../constants"
import { useRepoStats } from "../hooks/use-repo-stats"
import { SOURCE_ICONS } from "../lib/filter-icons"
import { RateLimitError, statsSourcesOf, type RepoStats } from "../lib/repo-stats"
import type { Technology } from "../types"

/** "3 days ago", in the page's language. */
function timeAgo(iso: string, locale: string): string {
    const seconds = (new Date(iso).getTime() - Date.now()) / 1000
    const units: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]]
    const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
    }
    return format.format(0, "minute")
}

function Stat({ icon, label, value, title }: { icon: ReactNode; label: string; value: string; title?: string }) {
    return (
        <div className="flex flex-col gap-0.5 rounded-md border border-border px-3 py-2" title={title ?? label}>
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
        </div>
    )
}

/** Live stars, forks, issues and downloads of the technology's repositories and packages (details page only). */
export function RepoStatsCard({ technology }: { technology: Technology }) {
    const { t, i18n } = useTranslation("technologies")
    const sources = statsSourcesOf(technology)
    const results = useRepoStats(sources)
    if (sources.length === 0) return null

    const compact = new Intl.NumberFormat(i18n.language, { notation: "compact", maximumFractionDigits: 1 })
    const exact = new Intl.NumberFormat(i18n.language)
    const fetching = results.some((result) => result.isFetching)
    const refresh = () => results.forEach((result) => void result.refetch())

    const stats = (data: RepoStats) => {
        const icon = "size-3.5"
        const items: { key: string; icon: ReactNode; label: string; value?: number }[] = [
            { key: "stars", icon: <RiStarLine className={icon} aria-hidden />, label: t("stat_stars"), value: data.stars },
            { key: "forks", icon: <RiGitForkLine className={icon} aria-hidden />, label: t("stat_forks"), value: data.forks },
            { key: "issues", icon: <RiBugLine className={icon} aria-hidden />, label: t("stat_open_issues"), value: data.openIssues },
            { key: "watchers", icon: <RiEyeLine className={icon} aria-hidden />, label: t("stat_watchers"), value: data.watchers },
            { key: "weekly", icon: <RiDownloadLine className={icon} aria-hidden />, label: t("stat_weekly_downloads"), value: data.weeklyDownloads },
            { key: "recent", icon: <RiDownloadLine className={icon} aria-hidden />, label: t("stat_recent_downloads"), value: data.recentDownloads },
            { key: "total", icon: <RiDownloadLine className={icon} aria-hidden />, label: t("stat_total_downloads"), value: data.totalDownloads },
        ]
        return (
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                {items.filter((item) => item.value !== undefined).map((item) => (
                    <Stat key={item.key} icon={item.icon} label={item.label} value={compact.format(item.value!)} title={`${item.label}: ${exact.format(item.value!)}`} />
                ))}
                {data.lastActivity && (
                    <Stat
                        icon={<RiHistoryLine className={icon} aria-hidden />}
                        label={t("stat_last_activity")}
                        value={timeAgo(data.lastActivity, i18n.language)}
                        title={new Date(data.lastActivity).toLocaleString(i18n.language)}
                    />
                )}
            </dl>
        )
    }

    return (
        <section className={SECTION_CLASS} aria-busy={fetching}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{t("repo_stats_title")}</h2>
                <Button type="button" variant="ghost" size="icon" onClick={refresh} disabled={fetching} aria-label={t("repo_stats_refresh")} title={t("repo_stats_refresh")}>
                    <RiRefreshLine className={fetching ? "size-4 animate-spin" : "size-4"} aria-hidden />
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t("repo_stats_note")}</p>
            <ul className="flex flex-col gap-4">
                {sources.map((source, index) => {
                    const result = results[index]
                    const Icon = SOURCE_ICONS[source.platform]
                    return (
                        <li key={source.key} className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <Icon aria-hidden className="size-4 text-highlight" />
                                <span className="text-muted-foreground">{REPOSITORY_PLATFORM_NAMES[source.platform]}</span>
                                <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-highlight hover:underline">
                                    <bdi dir="ltr">{source.label}</bdi>
                                </a>
                                {result?.data?.archived && <Badge variant="outline" className="border-destructive/40 text-destructive">{t("stat_archived")}</Badge>}
                            </div>
                            {result?.isPending && <div className="h-16 animate-pulse rounded-md bg-muted" aria-label={t("repo_stats_loading")} />}
                            {result?.isError && (
                                <p role="alert" className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <RiErrorWarningLine className="size-4 shrink-0" aria-hidden />
                                    {t(result.error instanceof RateLimitError ? "repo_stats_rate_limited" : "repo_stats_error", { host: REPOSITORY_PLATFORM_NAMES[source.platform] })}
                                </p>
                            )}
                            {result?.data && stats(result.data)}
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
