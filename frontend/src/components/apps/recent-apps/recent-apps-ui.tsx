"use client"
import { useEffect, useMemo, useSyncExternalStore } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiHistoryLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks/useAuth"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { getVisibleApps } from "@/shared/constants/apps-list"
import { Visitor } from "@/shared/lib/visitor"
import type { VisitorTypes } from "@/shared/types"
import { useAppsTranslation } from "../hooks"
import { recentApps } from "../lib"
import { timeAgo } from "@/shared/lib/datetime"

const RECENT_APPS_LIMIT = 5

// The visits are saved on the device: read once per mount (the server and the first render see none).
let snapshot: string | null = null
const subscribe = () => () => {}
const getSnapshot = (): string => (snapshot ??= JSON.stringify(new Visitor().getVisitedPages()))
const getServerSnapshot = (): string => "[]"

/** Side card of the apps page: the apps last opened on this device, with links back to them. */
export function RecentApps() {
    const { i18n } = useTranslation()
    const { t, appTitle } = useAppsTranslation()
    const { isAdmin } = useAuth()
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

    // read again next time: apps opened meanwhile belong to the list
    useEffect(() => () => { snapshot = null }, [])

    const items = useMemo(
        () => recentApps(JSON.parse(raw) as VisitorTypes["visited_pages"], getVisibleApps(isAdmin), RECENT_APPS_LIMIT),
        [raw, isAdmin],
    )

    return (
        <CollapsibleSideCard
            label={t("recent_apps_title")}
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("recent_apps_title")}</span>}
        >
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("recent_apps_empty")}</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {items.map(({ app, lastVisit, visits }) => (
                        <li key={app.id}>
                            <Link
                                href={app.path}
                                className="flex items-center gap-3 rounded-lg border border-solid border-border bg-muted/40 p-2 transition-colors hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={app.image} alt="" loading="lazy" className="size-10 shrink-0 rounded-md object-cover" />
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm font-medium">{appTitle(app)}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {timeAgo(lastVisit, i18n.language)} · {t("recent_apps_visits", { count: visits })}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
