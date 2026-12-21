"use client"
import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the layout of the article page, shown while the article loads. */
export function ArticlePageSkeleton() {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="grid gap-4 min-[901px]:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
            <span className="sr-only">{t("loading")}</span>
            <Skeleton className="h-80 w-full rounded-sm" />
            <div className="flex flex-col gap-3 rounded-lg bg-card p-4">
                <Skeleton className="h-7 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
            </div>
        </div>
    )
}