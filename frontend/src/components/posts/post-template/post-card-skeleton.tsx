"use client"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <PostTemplate/>, shown while posts load. */
export function PostCardSkeleton() {
    return (
        <Card className="flex w-full flex-col overflow-hidden bg-card text-card-foreground" aria-hidden>
            <CardHeader className="flex-row items-center gap-3 space-y-0 p-4 pb-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 p-4 pt-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="aspect-video max-h-[300px] w-full" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-1/2" />
            </CardContent>
            <div className="border-t p-2"><Skeleton className="h-8 w-full" /></div>
        </Card>
    )
}

export function PostsListSkeleton({ count = 3 }: { count?: number }) {
    const { t } = useTranslation("posts")
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <PostCardSkeleton key={i} />)}
        </div>
    )
}
