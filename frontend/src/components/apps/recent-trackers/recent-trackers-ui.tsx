"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiFlagLine, RiHistoryLine } from "react-icons/ri"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { timeAgo } from "@/shared/lib/datetime"
import { AppRoutes } from "@/shared/routes"
import { StatusLabel } from "../../progress-tracker/status-badge"
import { TrackersQuery } from "../../progress-tracker/queries/trackers-query"

/** Trackers shown in the card. */
const SHOWN = 10

type Props = {
    /** The tracker on screen: not listed (it is the one being viewed). */
    currentTrackerId: number
}

/** Side card of the tracker page: the user's last updated trackers, with links to them. */
export function RecentTrackers({ currentTrackerId }: Props) {
    const { t, i18n } = useTranslation("progress-tracker")
    const { trackers, isLoading } = TrackersQuery()
    const list = trackers.filter(tracker => tracker.id !== currentTrackerId).slice(0, SHOWN)

    return (
        <CollapsibleSideCard
            label={t("recent_trackers")}
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("recent_trackers")}</span>}
        >
            {isLoading && list.length === 0 ? null : list.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("recent_trackers_empty")}</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {list.map(tracker => (
                        <li key={tracker.id}>
                            <Link
                                href={AppRoutes.tracker({ tracker_id: tracker.id })}
                                className="flex items-center gap-3 rounded-lg border border-solid border-border bg-muted/40 p-2 transition-colors hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {tracker.image?.cdn ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={tracker.image.cdn} alt="" loading="lazy" className="size-10 shrink-0 rounded-md object-cover" />
                                ) : (
                                    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                        <RiFlagLine />
                                    </span>
                                )}
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm font-medium">{tracker.title}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        <StatusLabel status={tracker.status} className="gap-1 align-middle" /> · {timeAgo(tracker.update, i18n.language)}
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
