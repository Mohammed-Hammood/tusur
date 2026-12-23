'use client'
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useTaskTimer } from "@/components/progress-tracker/hooks";
import { TrackerCard, TrackerCardSkeleton, TasksFilters, TimerDigits, TrackersAnalyticsModal, DefaultTasksFilters, SharedTrackerQuery, markSharedTrackerViewed } from "@/components/progress-tracker";
import { useAuth } from "@/components/shared/hooks";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { Avatar, AvatarFallback, AvatarImage, Card } from "@/components/shared/shadcn-ui";
import { AppRoutes } from "@/shared/routes";
import { Endpoints } from "@/shared/constants";
import { TasksFiltersT } from "@/shared/types";
import { TaskCard } from "./task-card";
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { formatDateTime } from "@/shared/lib/datetime"


const SharedFilters: TasksFiltersT = { ...DefaultTasksFilters, order: "id", limit: 10 }

function TrackerPage() {
    const { token } = useParams();
    const [filters, setFilters] = useState<TasksFiltersT>(SharedFilters);
    const { archived: archivedTasks, status, order, page, limit } = filters;
    const url = Endpoints.trackerByToken({ token: token as string });

    const [analyticsModal, setAnalyticsModal] = useState<boolean>(false);

    const { tracker, tasks, activeTask, owner, expiresAt, expired, isLoading: loading } = SharedTrackerQuery(url);
    const { t, i18n } = useTranslation();

    // One opening of the page is counted (not its refreshes); logged in, so the owner's own visits don't count.
    const { token: authToken, isLoading: isAuthenticating } = useAuth();
    const counted = useRef(false);
    useEffect(() => {
        if (counted.current || isAuthenticating || !token) return
        counted.current = true
        void markSharedTrackerViewed(token as string, authToken)
    }, [token, authToken, isAuthenticating])

    // The link brings all the tasks: the archive filter is applied here (the React Compiler memoizes these).
    const time = (date: string) => new Date(date).getTime()
    const filteredTasks = tasks
        .filter((task) => task.archived === archivedTasks)
        .filter((task) => status === "All" || task.status === status)
        .sort((a, b) => order === "-id" ? time(b.update) - time(a.update) : time(a.update) - time(b.update))
    const queryset = filteredTasks.slice((page - 1) * limit, page * limit)

    useEffect(() => {
        if (tracker) document.title = tracker.title
    }, [tracker])

    // The timer is calculated from the task's `start`: the viewer sees it running or stopped
    // exactly as the polled task says, with no state to keep in sync.
    const activeMilliseconds = useTaskTimer(activeTask)

    const resetFilters = () => setFilters(SharedFilters)

    const pagination = (
        <Pagination
            queryset={queryset}
            page={page}
            setPage={(page) => setFilters(s => ({ ...s, page }))}
            totalCount={filteredTasks.length}
            limit={limit}
        />
    )

    if (expired) return (
        <main className="flex flex-col gap-2.5">
            <Card className="mx-auto mt-6 flex w-full max-w-[600px] flex-col items-center gap-2 bg-card p-8 text-center text-card-foreground">
                <h1 className="text-lg font-semibold">{t("share_link_expired_title")}</h1>
                <p className="text-muted-foreground">{t("share_link_expired_text")}</p>
            </Card>
        </main>
    )

    const ownerName = owner?.full_name || owner?.handle || ""

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: tracker?.title ?? "", path: "" }]} />

            <SideLayout>
                <SideColumn>
                    <TasksFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        tasksCount={filteredTasks.length}
                        disabled={!tracker}
                        onAnalytics={tracker ? () => setAnalyticsModal(true) : undefined}
                    />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {owner && (
                        <Card className="flex flex-wrap items-center justify-between gap-2 bg-card p-3 text-card-foreground">
                            <Link href={AppRoutes.profile({ domain: owner.handle })} className="flex items-center gap-2.5 hover:underline">
                                <Avatar>
                                    <AvatarImage src={owner.avatar?.src} alt="" />
                                    <AvatarFallback>{ownerName.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span className="text-sm">
                                    {t("shared_by")} <span className="font-medium" dir="auto">{ownerName}</span>
                                </span>
                            </Link>
                            <span className="text-xs text-muted-foreground">
                                {t("shared_read_only")}
                                {expiresAt && <> · {t("share_link_expires_on", { date: formatDateTime(expiresAt, i18n.language) })}</>}
                            </span>
                        </Card>
                    )}
                    {!tracker
                        ? <TrackerCardSkeleton />
                        : <>
                            <TrackerCard tracker={tracker} />
                            {activeTask && !activeTask.archived &&
                                <Card className="bg-card p-4 text-card-foreground">
                                    <TimerDigits milliseconds={activeMilliseconds} />
                                </Card>}
                        </>}

                    {filteredTasks.length > limit && pagination}

                    {queryset.length > 0
                        ? <div className="flex flex-col gap-2">
                            {queryset.map(item => (
                                <TaskCard key={item.id} task={item} />
                            ))}
                        </div>
                        : !loading && tracker
                            ? <Card className="bg-card p-6 text-center text-muted-foreground">{t("no_tasks_found")}</Card>
                            : null}
                </section>
            </SideLayout>
        </main>

        <TrackersAnalyticsModal
            open={analyticsModal}
            onClose={() => setAnalyticsModal(false)}
            type="alltasks"
            tracker={tracker}
        />
    </>)
}
export default TrackerPage;
