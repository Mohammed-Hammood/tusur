"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Badge, Card, CardContent, CardHeader, CardTitle, Skeleton } from "@/components/shared/shadcn-ui"
import { StatusBadge } from "../status-badge"
import { TrackerTypeLabel } from "../tracker-type"
import { TrackerTypes, ImageTypes } from "@/shared/types";

type Props = {
    tracker: TrackerTypes
}

export const TrackerCard = ({ tracker }: Props) => {
    const { t } = useTranslation()
    const [activeImage, setActiveImage] = useState<null | ImageTypes>(null)

    return (
        <>
            <Card className="overflow-hidden bg-card text-card-foreground">
                {tracker.image?.cdn && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={tracker.image.cdn}
                        alt=""
                        className="max-h-96 w-full cursor-zoom-in object-cover"
                        onClick={() => setActiveImage(tracker.image)}
                    />
                )}

                <CardHeader className="gap-2 p-4 pb-2">
                    <CardTitle className="break-words text-xl leading-snug" title={tracker.title}>{tracker.title}</CardTitle>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline"><TrackerTypeLabel type={tracker.type} /></Badge>
                        <StatusBadge status={tracker.status} />
                    </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-3 p-4 pt-2">
                    <div className="whitespace-pre-wrap break-words rounded-md border p-3 text-sm leading-6">
                        {tracker.description.length < 200
                            ? tracker.description
                            : <details>
                                <summary className="cursor-pointer select-none">{t("note")}...</summary>
                                <div className="mt-2 whitespace-pre-line break-words">{tracker.description}</div>
                            </details>}
                    </div>
                </CardContent>
            </Card>

            <ImageMagnifier
                activeImage={activeImage}
                setActiveImage={setActiveImage}
            />
        </>
    )
}

/** Placeholder with the same layout as <TrackerCard/>, shown while the tracker loads. */
export function TrackerCardSkeleton() {
    return (
        <Card className="overflow-hidden bg-card text-card-foreground" aria-hidden>
            <Skeleton className="h-56 w-full rounded-none" />
            <div className="flex flex-col gap-3 p-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
            </div>
        </Card>
    )
}
