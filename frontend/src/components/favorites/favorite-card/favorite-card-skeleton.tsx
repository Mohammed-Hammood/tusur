"use client"
import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <FavoriteCard/>, shown while favorites load. */
function FavoriteCardSkeleton() {
    return (
        <div className="flex min-h-[110px] overflow-hidden rounded-lg border border-border bg-card" aria-hidden>
            <Skeleton className="w-28 shrink-0 rounded-none min-[601px]:w-40" />
            <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
                <div className="mt-auto flex items-center justify-between">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="size-8 rounded-md" />
                </div>
            </div>
        </div>
    )
}

export function FavoritesListSkeleton({ count = 4 }: { count?: number }) {
    const { t } = useTranslation("favorites")
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <FavoriteCardSkeleton key={i} />)}
        </div>
    )
}
