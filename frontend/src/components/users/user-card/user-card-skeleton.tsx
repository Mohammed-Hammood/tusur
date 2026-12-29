"use client"
import { useTranslation } from "react-i18next"
import { Card, Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <UserCard/>, shown while users load. */
export function UserCardSkeleton() {
    return (
        <Card className="flex flex-col gap-3 bg-card p-4 text-card-foreground" aria-hidden>
            <div className="flex items-center gap-3">
                <Skeleton className="size-14 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
            </div>
            <div className="flex min-h-[3.75rem] flex-col gap-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
            </div>
            <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-24 rounded-md" />
                <Skeleton className="h-8 w-28 rounded-md" />
            </div>
        </Card>
    )
}

export function UsersListSkeleton({ count = 6 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <UserCardSkeleton key={i} />)}
        </div>
    )
}
