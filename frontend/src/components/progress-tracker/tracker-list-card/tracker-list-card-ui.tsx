"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiDeleteBinLine, RiEditLine, RiPercentLine } from "react-icons/ri"
import {
    Badge,
    Button,
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
    Skeleton,
} from "@/components/shared/shadcn-ui"
import { StatusBadge } from "../status-badge"
import { TrackerTypeLabel } from "../tracker-type"
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import type { StatusTypes, TrackerTypes, TrackerTypeT } from "@/shared/types";

type Props = {
    tracker: TrackerTypes
    onEdit: (tracker: TrackerTypes) => void
    onDelete: (tracker: TrackerTypes) => void
    /** Shows only the trackers of this type (the filter of the list). */
    onTypeClick?: (type: TrackerTypeT) => void
    /** Shows only the trackers with this status (the filter of the list). */
    onStatusClick?: (status: StatusTypes) => void
}

const FILTER_BUTTON = "rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

/** Card of one tracker in the list of the trackers page. */
export function TrackerListCard({ tracker, onEdit, onDelete, onTypeClick, onStatusClick }: Props) {
    const { t } = useTranslation()
    const href = AppRoutes.tracker({ tracker_id: tracker.id })
    const image = tracker.image?.cdn

    return (
        <Card className="group flex flex-col overflow-hidden bg-card transition-shadow hover:shadow-md sm:flex-row text-card-foreground">
            <Link href={href} className="block shrink-0 overflow-hidden bg-muted sm:w-44" tabIndex={-1} aria-hidden>
                {image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] sm:h-full"
                    />
                    : <div className="h-40 w-full sm:h-full" />}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
                <CardHeader className="gap-2 p-4 pb-2">
                    <CardTitle className="text-lg leading-snug">
                        <Link href={href} className="hover:underline" title={tracker.title}>{tracker.title}</Link>
                    </CardTitle>
                </CardHeader>

                <CardContent className="flex-1 px-4 pb-3">
                    <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {tracker.description}
                    </p>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-2 px-4 pb-4">
                    <div className="flex items-center gap-2">
                        {onTypeClick ? (
                            <button type="button" onClick={() => onTypeClick(tracker.type)} title={t("filter_by_type")} className={FILTER_BUTTON}>
                                <Badge variant="outline" className="cursor-pointer"><TrackerTypeLabel type={tracker.type} /></Badge>
                            </button>
                        ) : <Badge variant="outline"><TrackerTypeLabel type={tracker.type} /></Badge>}
                        {onStatusClick ? (
                            <button type="button" onClick={() => onStatusClick(tracker.status)} title={t("filter_by_status")} className={FILTER_BUTTON}>
                                <StatusBadge status={tracker.status} className="cursor-pointer" />
                            </button>
                        ) : <StatusBadge status={tracker.status} />}
                        <span
                            title={t(tracker.add_to_progress
                                ? "this_tracker_is_included_in_progress_percentage"
                                : "this_tracker_is_not_included_in_progress_percentage")}
                            className={cn("inline-flex", tracker.add_to_progress ? "text-green-600" : "text-red-500")}
                        >
                            <RiPercentLine className="h-4 w-4" aria-hidden />
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title={`${t("edit")} ${tracker.title}`}
                            aria-label={`${t("edit")} ${tracker.title}`}
                            onClick={() => onEdit(tracker)}
                        >
                            <RiEditLine className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title={`${t("delete")} ${tracker.title}`}
                            aria-label={`${t("delete")} ${tracker.title}`}
                            onClick={() => onDelete(tracker)}
                        >
                            <RiDeleteBinLine className="h-4 w-4" />
                        </Button>
                    </div>
                </CardFooter>
            </div>
        </Card>
    )
}

/** Placeholder with the same layout as <TrackerListCard/>, shown while trackers load. */
export function TrackerListCardSkeleton() {
    return (
        <Card className="flex flex-col overflow-hidden bg-card sm:flex-row text-card-foreground" aria-hidden>
            <Skeleton className="h-40 w-full rounded-none sm:h-auto sm:w-44" />
            <div className="flex flex-1 flex-col">
                <CardHeader className="gap-2 p-4 pb-2">
                    <Skeleton className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="flex flex-col gap-2 px-4 pb-3">
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-2/3" />
                </CardContent>
                <CardFooter className="flex items-center justify-between px-4 pb-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <div className="flex gap-1">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                    </div>
                </CardFooter>
            </div>
        </Card>
    )
}

export function TrackersListSkeleton({ count = 4 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <TrackerListCardSkeleton key={i} />)}
        </div>
    )
}
