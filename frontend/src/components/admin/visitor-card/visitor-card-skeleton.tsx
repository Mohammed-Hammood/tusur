"use client"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <VisitorCard/>, shown while visitors load. */
export function VisitorCardSkeleton() {
    return (
        <Card className="flex flex-col overflow-hidden bg-card text-card-foreground" aria-hidden>
            <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 p-4 pb-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-9 w-24 rounded-md" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2 px-4 pb-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="mt-1 h-10 w-full rounded-md" />
            </CardContent>
        </Card>
    )
}

export function VisitorsListSkeleton({ count = 5 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <VisitorCardSkeleton key={i} />)}
        </div>
    )
}
