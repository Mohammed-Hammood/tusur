'use client'
import { useEffect, useState } from "react";
import { getResetTask, getTaskElapsed, getToggledTask, useInvalidateTrackers } from "@/components/progress-tracker/hooks";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { downloadTrackerTasks, TrackerQuery, useTrackersHistoryStore, TrackersFileError, TrackersQuery, importTrackerTasks, pinTrackerQuote, resetTask, selectTask, startTask, stopTask, usePinnedTaskStore } from "@/components/progress-tracker";
import { toast } from "react-toastify";
import { RecentTrackers } from "@/components/apps";
import {
    TrackerCard,
    TrackerCardSkeleton,
    ActiveTaskCard,
    TaskCard,
    TasksFilters,
    AddEditTrackerModal,
    AddEditTaskModal,
    DeleteTrackerModal,
    DeleteTaskModal,
    TrackersAnalyticsModal,
    ResetTimerModal,
    TaskArchivedModal,
    ShareTrackerModal,
} from "@/components/progress-tracker";
import { QuoteCategories } from "@/components/quotes/constants";
import { LoginRequired } from "@/components/shared/login-required";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { Button, Card } from "@/components/shared/shadcn-ui";
import { TaskTypes, TrackerTypes } from "@/shared/types";
import { useTranslation } from "react-i18next";
import { SideColumn, SideLayout } from "@/components/shared/side-card"


function TrackerPage() {
    const { trackers } = TrackersQuery()
    const {
        filters,
        setFilters,
        resetFilters,
        tasks,
        queryset,
        url,
        loading,
        quote,
        tracker_id,
        tasks_count,
        setTasks,
        setActiveTask,
        setTracker,
        tracker,
        activeTask,
        refetch: refetchTracker,
    } = TrackerQuery()

    const [analyticsModal, setAnalyticsModal] = useState<boolean>(false);
    const [resetTimerModal, setResetTimerModal] = useState<boolean>(false)
    const [deleteTrackerModal, setDeleteTrackerModal] = useState<boolean>(false);
    const [deleteTaskModal, setDeleteTaskModal] = useState<boolean>(false);
    const [addTaskModal, setAddTaskModal] = useState<boolean>(false);
    const [editTaskModal, setEditTaskModal] = useState<boolean>(false);
    const [archivedModal, setArchivedModal] = useState<boolean>(false);
    const [editTrackerModal, setEditTrackerModal] = useState<boolean>(false);
    const [shareModal, setShareModal] = useState<boolean>(false);
    const { isAuthenticated, isLoading: isAuthenticating, token, profile } = useAuth()

    // the tracker is remembered on this device ("Recently visited" of the progress tracker page)
    const addToHistory = useTrackersHistoryStore((state) => state.add)
    const userId = profile?.id
    useEffect(() => {
        if (!tracker || userId === undefined) return
        addToHistory({ id: tracker.id, user_id: userId, title: tracker.title, image: tracker.image?.cdn || undefined, status: tracker.status })
    }, [tracker?.id, tracker?.title, tracker?.status, tracker?.image?.cdn, userId, addToHistory]) // eslint-disable-line react-hooks/exhaustive-deps
    const handleError = useApiErrorHandler()

    const activeTracker = tracker ? tracker.status != 'Completed' && tracker.status !='Closed' : false;

    // The pinned (floating) timer: one task at a time, pinning another one replaces it.
    const pinned = usePinnedTaskStore((state) => state.pinned)
    const pinTask = usePinnedTaskStore((state) => state.pin)
    const unpinTask = usePinnedTaskStore((state) => state.unpin)
    const syncPinnedTask = usePinnedTaskStore((state) => state.syncTask)
    const syncPinnedTracker = usePinnedTaskStore((state) => state.syncTracker)
    const pinnedId = pinned?.task.id
    const isActiveTaskPinned = !!activeTask && pinnedId === activeTask.id

    // What this page knows about the pinned task is shown by the floating timer too.
    useEffect(() => {
        if (pinnedId === undefined) return
        const task = activeTask?.id === pinnedId ? activeTask : tasks.find((item) => item.id === pinnedId)
        if (!task) return
        if (task.archived) unpinTask()
        else syncPinnedTask(task)
    }, [pinnedId, activeTask, tasks, syncPinnedTask, unpinTask])

    // A completed or closed tracker: the floating timer cannot be started either.
    useEffect(() => {
        if (tracker) syncPinnedTracker(tracker.id, activeTracker, tracker.title)
    }, [tracker, activeTracker, syncPinnedTracker])

    const handlePinTask = (): void => {
        if (!activeTask || !tracker || userId === undefined) return
        if (isActiveTaskPinned) unpinTask()
        else pinTask({ task: activeTask, trackerId: tracker.id, trackerTitle: tracker.title, trackerActive: activeTracker, userId })
    }

    const { limit, page, archived: archivedTasks } = filters

    const { t, i18n } = useTranslation()

    // The page shows the change right away; when the server refuses it, the server's version comes back.
    const onSaveError = (error: unknown): void => {
        handleError(error)
        void refetchTracker()
    }

    // Starts / stops the timer, resets it and makes a task the current one. The server keeps the timers and the
    // automatic statuses: after the call the tracker is loaded again, so the page shows what the server recorded.
    // a started timer makes its tracker the last updated one: the recent trackers card is reloaded
    const invalidateTrackers = useInvalidateTrackers()
    const { mutate: runTask } = useMutation({
        mutationKey: ["tasks", "update"],
        mutationFn: (call: () => Promise<unknown>) => call(),
        retry: 0,
        onSuccess: () => {
            void refetchTracker()
            void invalidateTrackers()
        },
        onError: onSaveError,
    })

    const { mutate: updateTrackerQuote } = useMutation({
        mutationKey: ["progress-tracker", "pin-quote"],
        mutationFn: (updatedTracker: TrackerTypes) =>
            pinTrackerQuote(updatedTracker.id, updatedTracker.quote_pinned ? updatedTracker.quote_id : null, token),
        retry: 0,
        onError: onSaveError,
    })

    // Time of a task right now (the modals and the handlers below need it at the moment they run).
    const getTaskMilliseconds = (task: TaskTypes) => getTaskElapsed(task)

    const handleEnabledTask = (): void => {
        if (activeTask) {
            setActiveTask(getToggledTask(activeTask))
            const taskId = activeTask.id
            runTask(() => (activeTask.enabled ? stopTask(taskId, token) : startTask(taskId, token)))
        }
    }
    const resetTimer = (): void => {
        if (activeTask) {
            setActiveTask(getResetTask(activeTask))
            const current = activeTask
            runTask(() => resetTask(current, token))
        }
    }

    const activeTaskHandler = (task: TaskTypes): void => {
        const updatedTasks: TaskTypes[] = tasks.map((item) => {

            if (activeTask && item.id === activeTask.id) {
                const milliseconds = getTaskMilliseconds(activeTask);

                return {
                    ...activeTask,
                    milliseconds,
                    enabled: false,
                    active: false,
                }
            }
            else if (item.id === task.id) {
                const milliseconds = getTaskMilliseconds(item)

                const new_active_task: TaskTypes = {
                    ...task,
                    milliseconds,
                    enabled: false,
                    active: true,
                }
                setActiveTask(new_active_task);
                return new_active_task;
            }
            return {
                ...item,
                enabled: false,
                active: false,
            }
        })

        if (!activeTask || (activeTask && task.id !== activeTask.id)) {
            setTasks(updatedTasks);

            if (!archivedTasks) { //if the archived tasks displayed, then there's no need to update the active task in the backend.

                // the timer of the task that was current stops (the server only switches the current task)
                const previous = activeTask
                runTask(async () => {
                    if (previous?.enabled) await stopTask(previous.id, token)
                    await selectTask(task.id, token)
                })
            }
        }
    }

    // The tasks of this tracker as a JSON file, and the tasks of a file added to it.
    const exportTasks = (): void => {
        if (tracker) downloadTrackerTasks(tracker.id, token).catch(handleError)
    }
    const importTasks = (text: string): void => {
        if (!tracker) return
        importTrackerTasks(tracker.id, text, token)
            .then(({ tasks: added }) => {
                void refetchTracker()
                toast.success(t("tasks_import_done", { tasks: added }), { position: "top-center", rtl: i18n.dir() === "rtl" })
            })
            .catch((error) => {
                if (error instanceof TrackersFileError) toast.error(t(error.message), { position: "top-center", rtl: i18n.dir() === "rtl" })
                else handleError(error)
            })
    }

    const handlePinQuote = (): void => {
        if (quote && tracker) {
            const quotePinned = tracker.quote_pinned;
            const updatedTracker = {
                ...tracker,
                quote_pinned: !quotePinned,
                quote_id: quote.id
            }
            setTracker(updatedTracker)
            updateTrackerQuote(updatedTracker)
        }
    }

    if (!isAuthenticated && !isAuthenticating && !loading) return (<LoginRequired />);

    const trackerTitle = tracker ? tracker.title : (trackers.find(g => g.id === parseInt(tracker_id)))?.title

    const pagination = (
        <Pagination
            queryset={tasks}
            page={page}
            setPage={(page) => setFilters({ ...filters, page })}
            totalCount={tasks_count}
            limit={limit}
        />
    )

    return (<>
        <main className="flex flex-col gap-2.5">
            {trackerTitle && (
                <PathBar subPaths={[{ title: trackerTitle, path: "" }]} />
            )}

            <SideLayout>
                <SideColumn>
                    <TasksFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        tasksCount={tasks_count}
                        disabled={!tracker}
                        onAddTask={activeTracker ? () => setAddTaskModal(true) : undefined}
                        onEditTracker={tracker ? () => setEditTrackerModal(true) : undefined}
                        onDeleteTracker={tracker ? () => setDeleteTrackerModal(true) : undefined}
                        onAnalytics={tracker ? () => setAnalyticsModal(true) : undefined}
                        onShare={tracker ? () => setShareModal(true) : undefined}
                        onExport={tracker ? exportTasks : undefined}
                        onImport={tracker ? importTasks : undefined}
                    />
                    <RecentTrackers currentTrackerId={parseInt(tracker_id)} />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {tracker ? <>
                        <TrackerCard
                            tracker={tracker}
                            handlePinQuote={handlePinQuote}
                            quote={quote}
                        />
                        {activeTask && !activeTask.archived && activeTracker &&
                            <ActiveTaskCard
                                activeTask={activeTask}
                                handleEnabledTask={handleEnabledTask}
                                setResetTimerModal={setResetTimerModal}
                                pinned={isActiveTaskPinned}
                                onPin={handlePinTask}
                                updateTitle={!pinned}
                            />}
                    </> : <TrackerCardSkeleton />}

                    {tasks_count > limit && pagination}

                    {tasks.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {queryset.map(item => (
                                <TaskCard
                                    key={item.id}
                                    task={item}
                                    disabled={!activeTracker}
                                    activeTask={activeTask}
                                    setEditTaskModal={setEditTaskModal}
                                    setDeleteTaskModal={setDeleteTaskModal}
                                    setArchivedModal={setArchivedModal}
                                    activeTaskHandler={activeTaskHandler}
                                />
                            ))}
                        </div>
                    ) : (
                        <Card className="flex flex-col items-center gap-2 bg-card p-6 text-center text-card-foreground">
                            {!archivedTasks && !loading && activeTracker ? <>
                                <p className="text-muted-foreground">{t("you_don_t_have_tasks")}</p>
                                <Button variant="secondary" type="button" onClick={() => setAddTaskModal(true)}>
                                    {t("add_a_task")}
                                </Button>
                            </> : null}

                            {!loading && archivedTasks
                                ? <p className="text-muted-foreground">{t("you_don_t_have_any_tasks_in_the_archive_yet")}</p>
                                : null}
                        </Card>
                    )}

                    {tasks_count > limit && queryset.length >= 5 && pagination}
                </section>
            </SideLayout>
        </main>

        <AddEditTrackerModal
            quoteCategories={QuoteCategories}
            open={editTrackerModal}
            onClose={() => setEditTrackerModal(false)}
            tracker={tracker}
            setTracker={setTracker}
        />
        <DeleteTrackerModal
            open={deleteTrackerModal}
            onClose={() => setDeleteTrackerModal(false)}
            tracker={tracker}
            setTracker={setTracker}
        />
        <AddEditTaskModal
            open={addTaskModal}
            onClose={() => setAddTaskModal(false)}
            tracker={tracker}
            setActiveTask={setActiveTask}
            setTasks={setTasks}
            url={url}
            getTaskMilliseconds={getTaskMilliseconds}
        />
        <AddEditTaskModal
            open={editTaskModal}
            onClose={() => setEditTaskModal(false)}
            tracker={tracker}
            task={activeTask}
            setActiveTask={setActiveTask}
            setTasks={setTasks}
            url={url}
            getTaskMilliseconds={getTaskMilliseconds}
        />
        <DeleteTaskModal
            open={deleteTaskModal}
            onClose={() => setDeleteTaskModal(false)}
            task={activeTask}
            setActiveTask={setActiveTask}
            setTasks={setTasks}
            setPage={(page) => setFilters({ ...filters, page })}
            url={url}
        />
        <TaskArchivedModal
            open={archivedModal}
            onClose={() => setArchivedModal(false)}
            task={activeTask}
            setActiveTask={setActiveTask}
            setTasks={setTasks}
            setPage={(page) => setFilters({ ...filters, page })}
            archivedTasks={archivedTasks}
            url={url}
        />
        <TrackersAnalyticsModal
            open={analyticsModal}
            onClose={() => setAnalyticsModal(false)}
            type="alltasks"
            tracker={tracker}
        />
        <ShareTrackerModal
            open={shareModal}
            onClose={() => setShareModal(false)}
            tracker={tracker}
        />
        <ResetTimerModal
            open={resetTimerModal}
            onClose={() => setResetTimerModal(false)}
            reset={resetTimer}
        />
    </>)
}
export default TrackerPage;
