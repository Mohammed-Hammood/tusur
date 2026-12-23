"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiDeleteBinLine, RiErrorWarningLine, RiStarFill, RiStarHalfFill, RiStarLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { ApiError } from "@/shared/api/request"
import { cn } from "@/shared/lib"
import { SECTION_CLASS } from "../constants"
import { useAllRatings, useTechnologyRating } from "../hooks/use-ratings"
import { formatAverage, MAX_RATING, starFills } from "../lib/ratings"
import type { Technology } from "../types"

/** Five stars filled to the average (read only). */
export function StarsUI({ average, className }: { average: number | null | undefined; className?: string }) {
    return (
        <span className={cn("inline-flex items-center text-amber-500", className)} aria-hidden>
            {starFills(average).map((fill, index) =>
                fill === 1 ? <RiStarFill key={index} /> : fill === 0.5 ? <RiStarHalfFill key={index} className="rtl:-scale-x-100" /> : <RiStarLine key={index} />,
            )}
        </span>
    )
}

/** The average and the number of votes on a catalogue card; nothing until someone has rated it. */
export function RatingBadge({ technologyId }: { technologyId: string }) {
    const { t, i18n } = useTranslation("technologies")
    const { data } = useAllRatings()
    const summary = data?.[technologyId]
    if (!summary?.count) return null

    const average = formatAverage(summary.average, i18n.language)
    const title = t("rating_summary", { average, count: summary.count })
    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs" title={title}>
            <RiStarFill className="size-3 text-amber-500" aria-hidden />
            <span className="font-semibold tabular-nums">{average}</span>
            <span className="text-muted-foreground tabular-nums">({summary.count})</span>
            <span className="sr-only">{title}</span>
        </span>
    )
}

/** The rating section of the details page: everyone's average, and five stars this visitor can click (no account needed). */
export function RatingCard({ technology }: { technology: Technology }) {
    const { t, i18n } = useTranslation("technologies")
    const { query, rate, remove, visitor } = useTechnologyRating(technology.id)
    const [hovered, setHovered] = useState(0)
    const data = query.data
    const mine = data?.rating ?? 0
    const shown = hovered || mine
    const busy = rate.isPending || remove.isPending
    const failed = query.isError || rate.isError || remove.isError
    const average = formatAverage(data?.average, i18n.language)

    return (
        <section className={SECTION_CLASS} aria-busy={query.isFetching || busy}>
            <h2 className="font-semibold">{t("rating_title")}</h2>

            <div className="flex flex-wrap items-center gap-2">
                <StarsUI average={data?.average} className="text-lg" />
                <span className="text-sm">
                    {data?.count ? (
                        <>
                            <span className="font-semibold tabular-nums">{average}</span>{" "}
                            <span className="text-muted-foreground">{t("rating_votes", { count: data.count })}</span>
                        </>
                    ) : (
                        <span className="text-muted-foreground">{query.isPending ? t("rating_loading") : t("rating_none")}</span>
                    )}
                </span>
            </div>

            {visitor === null ? (
                <p className="text-sm text-muted-foreground">{t("rating_no_visitor")}</p>
            ) : (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm">{mine ? t("rating_yours") : t("rating_rate_it")}</span>
                    <div role="radiogroup" aria-label={t("rating_rate_it")} className="flex items-center" onMouseLeave={() => setHovered(0)}>
                        {Array.from({ length: MAX_RATING }, (_, index) => index + 1).map((value) => {
                            const label = t("rating_star", { count: value })
                            return (
                                <button
                                    key={value}
                                    type="button"
                                    role="radio"
                                    aria-checked={mine === value}
                                    aria-label={label}
                                    title={label}
                                    disabled={busy || !data}
                                    onMouseEnter={() => setHovered(value)}
                                    onFocus={() => setHovered(value)}
                                    onBlur={() => setHovered(0)}
                                    onClick={() => rate.mutate(value)}
                                    className="rounded p-0.5 text-2xl text-amber-500 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-highlight disabled:opacity-50"
                                >
                                    {value <= shown ? <RiStarFill aria-hidden /> : <RiStarLine aria-hidden />}
                                </button>
                            )
                        })}
                    </div>
                    {mine > 0 && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => remove.mutate()} disabled={busy} title={t("rating_remove")}>
                            <RiDeleteBinLine className="size-4" aria-hidden />
                            {t("rating_remove")}
                        </Button>
                    )}
                </div>
            )}

            {failed && (
                <p className="flex items-center gap-1.5 text-sm text-destructive" role="alert">
                    <RiErrorWarningLine className="size-4" aria-hidden />
                    {rate.error instanceof ApiError && rate.error.status === 429 ? t("rating_throttled") : t("rating_error")}
                </p>
            )}
            <p className="text-xs text-muted-foreground">{t("rating_note")}</p>
        </section>
    )
}
