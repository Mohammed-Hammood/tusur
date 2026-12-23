"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Star } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage, Button, Skeleton } from "@/components/shared/shadcn-ui"
import { DEFAULT_AVATAR } from "@/shared/api/backend"
import { cn, timeAgo } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import { useRaters } from "../../hooks/use-raters"
import { formatDateTime } from "@/shared/lib/datetime"

/** 1-5 stars, read only. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
    return (
        <span className={cn("flex shrink-0 items-center gap-0.5", className)} role="img" aria-label={`${rating}/5`} title={`${rating}/5`}>
            {[1, 2, 3, 4, 5].map(value => (
                <Star
                    key={value}
                    aria-hidden
                    className={cn("size-4", value <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/50")}
                />
            ))}
        </span>
    )
}

/** The content of the raters window: who rated, their stars and when; a click opens the profile. */
export function RatersList({ articleId, onNavigate }: { articleId: number; onNavigate: () => void }) {
    const { t, i18n } = useTranslation("articles")
    const { raters, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useRaters(articleId, true)

    if (isPending) {
        return (
            <div role="status" aria-busy="true" className="flex flex-col gap-3 p-3">
                {[0, 1, 2].map(i => (
                    <div key={i} className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-full" />
                        <Skeleton className="h-4 flex-1" />
                    </div>
                ))}
            </div>
        )
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center gap-2 p-4 text-center">
                <p className="text-sm text-muted-foreground">{t("ratings_error")}</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => refetch()}>{t("try_again")}</Button>
            </div>
        )
    }

    if (raters.length === 0) {
        return <p className="p-4 text-center text-sm text-muted-foreground">{t("ratings_empty")}</p>
    }

    return (
        <div className="flex flex-col">
            <ul className="flex flex-col">
                {raters.map(({ user, rating, rated_at }) => {
                    const name = user.full_name || user.handle
                    return (
                        <li key={user.id} className="border-b last:border-b-0">
                            <Link
                                href={AppRoutes.profile({ domain: user.handle })}
                                onClick={onNavigate}
                                className="flex items-center gap-3 p-2.5 hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                            >
                                <Avatar className="size-10">
                                    <AvatarImage src={user.avatar?.src || DEFAULT_AVATAR} alt="" className="object-cover" />
                                    <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span dir="auto" className="truncate font-medium">{name}</span>
                                    <time
                                        dateTime={rated_at}
                                        title={formatDateTime(rated_at, i18n.language)}
                                        className="text-xs text-muted-foreground"
                                    >
                                        {timeAgo(rated_at, i18n.language)}
                                    </time>
                                </span>
                                <Stars rating={rating} />
                            </Link>
                        </li>
                    )
                })}
            </ul>
            {hasNextPage && (
                <Button type="button" variant="ghost" className="w-full rounded-none border-t" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
                    {t("ratings_more")}
                </Button>
            )}
        </div>
    )
}
