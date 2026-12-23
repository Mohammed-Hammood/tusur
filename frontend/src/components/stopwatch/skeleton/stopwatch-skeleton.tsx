"use client"
import { useTranslation } from "react-i18next"
import { Card, Skeleton } from "@/components/shared/shadcn-ui"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/**
 * Placeholder of the whole page, shown while the timers are read from the device.
 * Same layout as the page (sidebar + a column of at most 900px), so nothing moves when it is replaced.
 */
export function StopwatchPageSkeleton({ count = 3 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite">
            <span className="sr-only">{t("loading")}</span>

            <div aria-hidden>
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-2">
                        <Skeleton className="h-7 w-40" />
                        <Skeleton className="h-4 w-full" />
                    </SideCard>
                    <SideCard>
                        <Skeleton className="h-[72px] w-full" />
                        <Skeleton className="h-4 w-40" />
                    </SideCard>
                    {/* the "Control panel" card */}
                    <SideCard>
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </SideCard>
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    <Card className="flex flex-col gap-3 bg-card p-4 text-card-foreground">
                        <Skeleton className="h-6 w-1/3" />
                        <Skeleton className="h-[110px] w-full" />
                        <div className="flex justify-center gap-2">
                            <Skeleton className="h-11 w-32" />
                            <Skeleton className="h-11 w-32" />
                        </div>
                    </Card>
                    {Array.from({ length: count }, (_, i) => (
                        <Card key={i} className="flex flex-col gap-3 bg-card p-2.5 text-card-foreground">
                            <Skeleton className="h-5 w-1/2" />
                            <div className="flex items-center justify-between">
                                <Skeleton className="h-7 w-24" />
                                <div className="flex gap-1">
                                    <Skeleton className="h-8 w-8 rounded-md" />
                                    <Skeleton className="h-8 w-8 rounded-md" />
                                    <Skeleton className="h-8 w-8 rounded-md" />
                                </div>
                            </div>
                        </Card>
                    ))}
                </section>
            </SideLayout>
            </div>
        </div>
    )
}
