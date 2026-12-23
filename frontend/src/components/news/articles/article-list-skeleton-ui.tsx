"use client"
import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/shared/shadcn-ui"

/** The shape of the list while the news loads. */
export function ArticleListSkeleton() {
    const { t } = useTranslation("news")
    return (
        <div role="status" aria-label={t("loading_label")} className="flex flex-col gap-2">
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-6 w-4/5" />
            </div>
            {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex gap-4 rounded-lg border border-border bg-card p-4">
                    <div className="flex flex-1 flex-col gap-3">
                        <Skeleton className="h-3 w-1/5" />
                        <Skeleton className="h-5 w-11/12" />
                        <Skeleton className="h-3 w-3/4" />
                    </div>
                    <Skeleton className="h-24 w-32 shrink-0 sm:h-28 sm:w-40" />
                </div>
            ))}
        </div>
    )
}
