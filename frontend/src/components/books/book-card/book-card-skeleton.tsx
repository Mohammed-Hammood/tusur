"use client"
import { useTranslation } from "react-i18next"
import { Card, Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <BookCard/>, shown while books load. */
export function BookCardSkeleton() {
    return (
        <Card className="flex flex-row overflow-hidden bg-card text-card-foreground" aria-hidden>
            <Skeleton className="min-h-[180px] w-[110px] shrink-0 rounded-none sm:min-h-[200px] sm:w-[150px]" />
            <div className="flex flex-1 flex-col gap-2 p-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-5/6" />
                <div className="flex gap-1.5">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                </div>
            </div>
        </Card>
    )
}

export function BooksListSkeleton({ count = 4 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <BookCardSkeleton key={i} />)}
        </div>
    )
}
