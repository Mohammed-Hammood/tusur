"use client"
import { useEffect, useMemo, useSyncExternalStore } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { AppIcon } from "@/components/shared/icons"
import { recentApps } from "@/shared/lib/recent-apps"
import { timeAgo } from "@/shared/lib/datetime"
import { Visitor } from "@/shared/lib/visitor"
import type { TApp, VisitorTypes } from "@/shared/types"
import { appText } from "../lib"
import { SECTION_TITLE } from "../tools/tools-by-category"
import { cn } from "@/shared/lib/cn"
import { HOME_CARD, HOME_CARD_HOVER, HOME_MUTED } from "../constants"

const SHOWN = 4

// The visits are saved on the device: read once per mount (the server and the first render see none).
let snapshot: string | null = null
const subscribe = () => () => {}
const getSnapshot = (): string => (snapshot ??= JSON.stringify(new Visitor().getVisitedPages()))
const getServerSnapshot = (): string => "[]"

/** "Continue where you left off": the tools last opened on this device (nothing on a first visit). */
export function ContinueApps({ apps }: { apps: TApp[] }) {
    const { t, i18n } = useTranslation("common")
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
    // read again next time: tools opened meanwhile belong to the list
    useEffect(() => () => { snapshot = null }, [])
    const items = useMemo(() => recentApps(JSON.parse(raw) as VisitorTypes["visited_pages"], apps, SHOWN), [raw, apps])

    if (!items.length) return null

    return (
        <section aria-labelledby="home-continue" className="flex flex-col gap-3">
            <h2 id="home-continue" className={SECTION_TITLE}>{t("home_continue")}</h2>
            <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                {items.map(({ app, lastVisit }) => (
                    <li key={app.id}>
                        <Link
                            href={app.path}
                            className={cn("group flex items-center gap-3 rounded-xl p-3 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", HOME_CARD, HOME_CARD_HOVER)}
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-highlight/20 text-white transition-colors group-hover:bg-black group-hover:text-white">
                                <AppIcon name={app.icon} className="size-4" />
                            </span>
                            <span className="flex min-w-0 flex-col">
                                <span className="truncate text-sm font-semibold">{appText(t, app).title}</span>
                                <span className={cn("truncate text-xs", HOME_MUTED)}>{timeAgo(lastVisit, i18n.language)}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
