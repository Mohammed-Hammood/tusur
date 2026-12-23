"use client"
import { useState } from "react"
import { authorNameIn } from "@/shared/lib/author-name";
import { isRtlLanguage } from "@/components/shared/language-select";
import { useTranslation } from "react-i18next"
import { RiPushpinFill, RiPushpinLine } from "react-icons/ri"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from "@/components/shared/shadcn-ui"
import { StatusBadge } from "../status-badge"
import { TrackerTypeLabel } from "../tracker-type"
import { TrackerTypes, ImageTypes, QuoteTypes } from "@/shared/types";
import { categoryKey } from "@/shared/lib/category-key"

type Props = {
    tracker: TrackerTypes
    /** Quote block - leave both out to hide it (e.g. on the shared page). */
    quote?: QuoteTypes | null
    handlePinQuote?: () => void
}

export const TrackerCard = ({ tracker, quote, handlePinQuote }: Props) => {
    const { t } = useTranslation()
    const [activeImage, setActiveImage] = useState<null | ImageTypes>(null)

    return (
        <>
            <Card className="overflow-hidden bg-card text-card-foreground">
                {tracker.image?.cdn && (
                    <img
                        src={tracker.image.cdn}
                        alt=""
                        className="max-h-96 w-full cursor-zoom-in object-cover"
                        onClick={() => setActiveImage(tracker.image)}
                    />
                )}

                <CardHeader className="gap-2 p-4 pb-2">
                    <CardTitle className="wrap-break-word text-xl leading-snug" title={tracker.title}>{tracker.title}</CardTitle>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline"><TrackerTypeLabel type={tracker.type} /></Badge>
                        <StatusBadge status={tracker.status} />
                    </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-3 p-4 pt-2">
                    <div className="whitespace-pre-wrap wrap-break-word rounded-md border p-3 text-sm leading-6">
                        {tracker.description.length < 200
                            ? tracker.description
                            : <details>
                                <summary className="cursor-pointer select-none">{t("note")}...</summary>
                                <div className="mt-2 whitespace-pre-line wrap-break-word">{tracker.description}</div>
                            </details>}
                    </div>

                    {tracker.is_quote_visible && quote && (
                        <div className="rounded-md border p-3 text-sm">
                            <details open>
                                <summary className="cursor-pointer select-none">{t("quote")}</summary>
                                <div
                                    dir={isRtlLanguage(quote.language) ? "rtl" : undefined}
                                    className="mt-2 whitespace-pre-wrap wrap-break-word rounded-md bg-neutral-950 px-3 py-2 text-base leading-7 text-white"
                                    title={`${t("category")} - ${t(categoryKey(tracker.quote_category), { ns: "common" })}\n${t("author")} - ${authorNameIn(quote.author, quote.language)}`}
                                >
                                    {quote.quote}
                                </div>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="font-medium">{t("author")}:</span>
                                    <span>{authorNameIn(quote.author, quote.language)}</span>
                                </div>
                                <div className="mt-1 flex items-center gap-1.5">
                                    <span className="font-medium">{t("favorites")}:</span>
                                    <FavoritesToggler
                                        objectId={quote.id}
                                        title={quote.quote}
                                        type={"Tracker"}
                                        slug=""
                                        image={quote.image?.cdn || ""}
                                    />
                                </div>
                                {handlePinQuote && (
                                    <div className="mt-1 flex items-center gap-1.5">
                                        <span className="font-medium">{t("pin_the_quote")}:</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={handlePinQuote}
                                            title={t(tracker.quote_pinned ? "pinned_quote" : "quote_not_pinned")}
                                            aria-pressed={tracker.quote_pinned}
                                        >
                                            {tracker.quote_pinned
                                                ? <RiPushpinFill className="h-4 w-4" />
                                                : <RiPushpinLine className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                )}
                            </details>
                        </div>
                    )}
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
