"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiFlagLine, RiHistoryLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { timeAgo } from "@/shared/lib/datetime"
import { AppRoutes } from "@/shared/routes"
import { StatusLabel } from "../status-badge"
import { useTrackersHistoryStore } from "../store"
import type { StatusTypes } from "@/shared/types"

/** Trackers shown in the card. */
const SHOWN = 10
const CONFIRM_MS = 3000

/**
 * Side card of the progress tracker: the trackers the logged in user opened last on this device, with links back
 * to them (newest first). Each account sees only its own trackers. Texts live in progress-tracker.json.
 */
export function RecentlyVisitedTrackers() {
    const { t, i18n } = useTranslation("progress-tracker")
    const { profile } = useAuth()
    const userId = profile?.id ?? null
    const { items, userId: loadedFor, load, remove, clear } = useTrackersHistoryStore()
    const [confirmClear, setConfirmClear] = useState(false)

    // read on the client (the list lives in localStorage), again when the account changes
    useEffect(() => {
        if (userId !== null && loadedFor !== userId) load(userId)
    }, [userId, loadedFor, load])

    if (userId === null) return null
    const list = loadedFor === userId ? items.slice(0, SHOWN) : []

    const onClear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), CONFIRM_MS)
            return
        }
        clear(userId)
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard
            label={t("recently_visited_trackers")}
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("recently_visited_trackers")}</span>}
        >
            {list.length > 0 && (
                <div className="flex">
                    <Button type="button" size="sm" variant={confirmClear ? "destructive" : "ghost"} className="h-8 gap-1.5 px-2" onClick={onClear}>
                        <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "recently_visited_clear_confirm" : "recently_visited_clear")}
                    </Button>
                </div>
            )}

            {list.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("recently_visited_empty")}</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {list.map((tracker) => (
                        <li key={tracker.id} className="group relative">
                            <Link
                                href={AppRoutes.tracker({ tracker_id: tracker.id })}
                                className="flex items-center gap-3 rounded-lg border border-solid border-border bg-muted/40 p-2 pe-9 transition-colors hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {tracker.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={tracker.image} alt="" loading="lazy" className="size-10 shrink-0 rounded-md object-cover" />
                                ) : (
                                    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                        <RiFlagLine />
                                    </span>
                                )}
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm font-medium">{tracker.title}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        <StatusLabel status={tracker.status as StatusTypes} className="gap-1 align-middle" /> · {timeAgo(tracker.visited, i18n.language)}
                                    </span>
                                </span>
                            </Link>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute inset-e-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                                onClick={() => remove(userId, tracker.id)}
                                title={t("recently_visited_remove")}
                                aria-label={`${t("recently_visited_remove")}: ${tracker.title}`}
                            >
                                <RiCloseLine aria-hidden />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
