"use client"
import { useCallback, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"
import { RiAddLine, RiTimerLine } from "react-icons/ri"
import { elapsedOf, shownOf, useStopwatch, type TimerT, type TimerValuesT } from "@/components/stopwatch/hooks"
import {
    filterTimers,
    ImportError,
    kindOf,
    parseTimersFile,
    playAlarm,
} from "@/components/stopwatch/lib"
import { useStopwatchStore } from "@/components/stopwatch/store"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button, Card } from "@/components/shared/shadcn-ui"
import {
    StopwatchDisplay,
    StopwatchPageSkeleton,
    StopwatchSidebar,
    TimerCard,
    AddEditTimerModal,
    DeleteTimerModal,
    ResetStopwatchModal,
    TimerHistoryModal,
} from "@/components/stopwatch"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { formatClock } from "@/shared/lib/datetime"

/** The values of the edit form: the time the timer reached (editing stops it). */
const formValuesOf = (timer: TimerT): TimerValuesT => ({
    name: timer.name,
    color: timer.color,
    msec: elapsedOf(timer, Date.now()),
    kind: kindOf(timer),
    durationMs: timer.durationMs,
})

export default function StopwatchPage() {
    const { t, i18n } = useTranslation()
    const rtl = i18n.dir() === "rtl"

    const onCountdownEnd = useCallback((timer: TimerT, late: boolean) => {
        const name = timer.name || t("timer_unnamed")
        // ended while the page was closed: no sound, just say it
        if (!late) playAlarm(t("countdown_finished_title"), t("countdown_finished", { name }))
        toast.info(t("countdown_finished", { name }), { position: "top-center", rtl, autoClose: late ? 4000 : 8000 })
    }, [t, rtl])

    const stopwatch = useStopwatch({ onCountdownEnd })
    const { ready, timers, active, now, totalMsec, mode } = stopwatch

    // the order, timers per page and search are remembered on the device (read after the first render: no mismatch)
    const filters = useStopwatchStore((state) => state.filters)
    const setFilters = useStopwatchStore((state) => state.setFilters)

    const [addModal, setAddModal] = useState<boolean>(false)
    const [resetModal, setResetModal] = useState<boolean>(false)
    const [editTimer, setEditTimer] = useState<TimerT | null>(null)
    const [deleteTimer, setDeleteTimer] = useState<TimerT | null>(null)
    const [historyId, setHistoryId] = useState<number | null>(null)

    const importFile = async (text: string) => {
        try {
            const imported = parseTimersFile(text)
            await stopwatch.importTimers(imported)
            toast.success(t("import_done", { count: imported.length }), { position: "top-center", rtl })
        } catch (error) {
            // an error of the API is already shown
            if (error instanceof ImportError) toast.error(t(error.message), { position: "top-center", rtl })
        }
    }

    if (stopwatch.error) {
        return (
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <Card className="mx-auto flex w-full max-w-[900px] flex-col items-center gap-3 bg-card p-6 text-center text-card-foreground">
                    <p className="text-muted-foreground">{t("account_load_error")}</p>
                    <Button type="button" onClick={stopwatch.retry}>{t("try_again")}</Button>
                </Card>
            </main>
        )
    }

    if (!ready) {
        return (
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <StopwatchPageSkeleton />
            </main>
        )
    }

    const { limit } = filters
    const matching = filterTimers(timers, filters)
    const pages = Math.max(1, Math.ceil(matching.length / limit))
    // a deleted timer can leave the last page empty: show the one before
    const currentPage = Math.min(filters.page, pages)
    const visible = matching.slice((currentPage - 1) * limit, currentPage * limit)
    // the live copy: the history modal follows the timer while it runs
    const historyTimer = timers.find(item => item.id === historyId) ?? null

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />

            <SideLayout>
                <SideColumn>
                    <StopwatchSidebar
                        timers={timers}
                        matchingCount={matching.length}
                        totalTime={formatClock(totalMsec)}
                        filters={filters}
                        setFilters={setFilters}
                        onAdd={() => setAddModal(true)}
                        mode={mode}
                        onImport={importFile}
                    />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {active ? (
                        <StopwatchDisplay
                            timer={active}
                            now={now}
                            onToggle={stopwatch.toggle}
                            onReset={() => setResetModal(true)}
                            onHistory={() => setHistoryId(active.id)}
                        />
                    ) : (
                        // no timer yet (or all deleted)
                        <Card className="flex flex-col items-center gap-3 bg-card p-8 text-center text-card-foreground">
                            <RiTimerLine className="size-10 text-muted-foreground" aria-hidden />
                            <p className="font-medium">{t("no_timers_yet")}</p>
                            <p className="text-sm text-muted-foreground">{t("no_timers_yet_hint")}</p>
                            <Button type="button" className="gap-2" onClick={() => setAddModal(true)}>
                                <RiAddLine aria-hidden /> {t("add_new_timer")}
                            </Button>
                        </Card>
                    )}

                    {visible.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            {visible.map(timer => (
                                <TimerCard
                                    key={timer.id}
                                    timer={timer}
                                    msec={shownOf(timer, now)}
                                    now={now}
                                    isActive={timer.id === active.id}
                                    onSelect={() => stopwatch.select(timer.id)}
                                    onToggleTotal={() => stopwatch.toggleTotal(timer.id)}
                                    onEdit={() => {
                                        // Editing stops the timer, so the form starts from the time it reached.
                                        stopwatch.select(timer.id)
                                        setEditTimer(timer)
                                    }}
                                    onDelete={() => setDeleteTimer(timer)}
                                    onHistory={() => setHistoryId(timer.id)}
                                />
                            ))}
                        </div>
                    ) : timers.length > 0 && (
                        // the search matches nothing
                        <Card className="flex flex-col items-center gap-2 bg-card p-6 text-center text-card-foreground">
                            <p className="text-muted-foreground">{t("no_timers_found", { query: filters.query.trim() })}</p>
                            <Button type="button" variant="secondary" onClick={() => setFilters(s => ({ ...s, query: "", page: 1 }))}>
                                {t("clear")}
                            </Button>
                        </Card>
                    )}

                    {matching.length > limit && (
                        <Pagination
                            queryset={visible}
                            page={currentPage}
                            setPage={(page: number) => setFilters(s => ({ ...s, page }))}
                            limit={limit}
                            totalCount={matching.length}
                        />
                    )}
                </section>
            </SideLayout>
        </main>

        <AddEditTimerModal
            open={addModal}
            onClose={() => setAddModal(false)}
            onSubmit={stopwatch.add}
        />
        <AddEditTimerModal
            open={!!editTimer}
            onClose={() => setEditTimer(null)}
            timer={editTimer && formValuesOf(editTimer)}
            onSubmit={(values) => editTimer && stopwatch.edit(editTimer.id, values)}
        />
        <ResetStopwatchModal
            open={resetModal}
            onClose={() => setResetModal(false)}
            reset={stopwatch.resetActive}
        />
        <DeleteTimerModal
            open={!!deleteTimer}
            onClose={() => setDeleteTimer(null)}
            timer={deleteTimer}
            onDelete={(timer) => stopwatch.remove(timer.id)}
        />
        <TimerHistoryModal
            timer={historyTimer}
            mode={mode}
            now={now}
            onClose={() => setHistoryId(null)}
            onClear={(timer) => stopwatch.clearHistory(timer.id)}
        />
    </>)
}
