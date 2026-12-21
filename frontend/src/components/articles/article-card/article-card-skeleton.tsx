"use client"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardFooter, CardHeader, Skeleton } from "@/components/shared/shadcn-ui"

/** Placeholder with the same layout as <ArticleCard/>, shown while articles load. */
export function ArticleCardSkeleton() {
    return (
        <Card className="flex flex-col overflow-hidden sm:flex-row" aria-hidden>
            <Skeleton className="aspect-video w-full shrink-0 rounded-none sm:aspect-auto sm:min-h-40 sm:w-56 md:w-64" />
            <div className="flex min-w-0 flex-1 flex-col">
                <CardHeader className="p-4 pb-2">
                    <Skeleton className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-2 px-4 pb-3">
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-2/3" />
                </CardContent>
                <CardFooter className="flex items-center justify-between px-4 pb-4">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <div className="flex gap-1">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                    </div>
                </CardFooter>
            </div>
        </Card>
    )
}

export function ArticlesListSkeleton({ count = 4 }: { count?: number }) {
    const { t } = useTranslation("articles")
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => <ArticleCardSkeleton key={i} />)}
        </div>
    )
}
