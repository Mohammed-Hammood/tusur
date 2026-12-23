"use client";
import { Suspense, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Button, Skeleton } from "@/components/shared/shadcn-ui";
import { useTimerHistory, type StopwatchModeT, type TimerT } from "../hooks";
import { historyStats } from "../lib/history";
import { cn } from "@/shared/lib";
import { formatDateTime, formatDurationUnits, formatTimeOfDay, weekdayName } from "@/shared/lib/datetime"

const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});

export type TimerHistoryModalPropsT = {
    timer: TimerT | null;
    mode: StopwatchModeT;
    now: number;
    onClose: () => void;
    /** Deletes the runs of the timer (its time stays). */
    onClear: (timer: TimerT) => Promise<void>;
};

/** At most this many runs in the list (the totals count them all). */
const LIST_LIMIT = 50;

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-0.5 rounded-md bg-muted p-2.5">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="font-mono text-sm font-semibold tabular-nums" dir="ltr">{value}</span>
        </div>
    );
}

function HistoryContent({ timer, mode, now, onClear, close }: Omit<TimerHistoryModalPropsT, "onClose" | "timer"> & { timer: TimerT; close: () => void }) {
    const { t, i18n } = useTranslation("stopwatch");
    const history = useTimerHistory(timer, mode, now);
    const [confirming, setConfirming] = useState(false);
    const [clearing, setClearing] = useState(false);
    const stats = historyStats(history.runs, now);
    const peak = Math.max(1, ...stats.days.map((d) => d.ms));

    const clear = async () => {
        setClearing(true);
        try {
            await onClear(timer);
            setConfirming(false);
        } catch {
            // the error is shown by the page
        } finally {
            setClearing(false);
        }
    };

    if (history.loading) {
        return (
            <div className="flex flex-col gap-3 p-2" role="status" aria-busy="true">
                <span className="sr-only">{t("loading")}</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}
                </div>
                <Skeleton className="h-28" />
                <Skeleton className="h-40" />
            </div>
        );
    }

    if (history.error) return <p className="p-4 text-center text-sm text-destructive">{t("history_error")}</p>;

    return (
        <div className="flex flex-col gap-4 p-2">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label={t("history_today")} value={formatDurationUnits(stats.today)} />
                <Stat label={t("history_week")} value={formatDurationUnits(stats.week)} />
                <Stat label={t("history_month")} value={formatDurationUnits(stats.month)} />
                <Stat label={t("history_total")} value={formatDurationUnits(history.totalMs)} />
            </div>

            {/* the last 7 days, one bar per day */}
            <figure className="flex flex-col gap-1.5">
                <figcaption className="text-xs text-muted-foreground">{t("history_last_7_days")}</figcaption>
                <div className="flex h-28 items-end gap-1.5" role="list">
                    {stats.days.map((d, i) => (
                        <div key={d.key} role="listitem" className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${weekdayName(d.date, i18n.language, "short")}: ${formatDurationUnits(d.ms)}`}>
                            <div
                                className={cn("w-full rounded-t-sm bg-primary/70", i === 6 && "bg-primary", d.ms === 0 && "bg-muted")}
                                style={{ height: `${Math.max(4, (d.ms / peak) * 100)}%` }}
                            />
                            <span className="text-[10px] text-muted-foreground">{weekdayName(d.date, i18n.language, "short")}</span>
                            <span className="sr-only">{formatDurationUnits(d.ms)}</span>
                        </div>
                    ))}
                </div>
            </figure>

            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{t("history_runs", { count: history.count })}</span>
                    {mode === "account" && <span>{t("history_last_30_days")}</span>}
                </div>
                {history.runs.length === 0 ? (
                    <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">{t("history_empty")}</p>
                ) : (
                    <ul className="flex max-h-64 flex-col divide-y overflow-y-auto rounded-md border">
                        {history.runs.slice(0, LIST_LIMIT).map((run) => (
                            <li key={run.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                                <span className="truncate">
                                    {formatDateTime(run.start, i18n.language)} – {run.ongoing ? t("history_now") : formatTimeOfDay(run.end, i18n.language)}
                                </span>
                                <span className={cn("shrink-0 font-mono tabular-nums", run.ongoing && "text-primary")} dir="ltr">
                                    {formatDurationUnits(run.ms)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
                {mode === "device" && <p className="text-xs text-muted-foreground">{t("history_device_note")}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                {confirming ? (
                    <>
                        <span className="w-full text-sm">{t("history_clear_question")}</span>
                        <Button type="button" variant="destructive" onClick={clear} disabled={clearing}>{t("history_clear")}</Button>
                        <Button type="button" variant="ghost" onClick={() => setConfirming(false)} disabled={clearing}>{t("timer_cancel")}</Button>
                    </>
                ) : (
                    <>
                        <Button type="button" variant="outline" onClick={() => setConfirming(true)} disabled={history.count === 0}>
                            {t("history_clear")}
                        </Button>
                        <Button type="button" onClick={close}>{t("close")}</Button>
                    </>
                )}
            </div>
        </div>
    );
}

/** The history of a timer: time today / this week / this month, a bar per day and its runs. */
export function TimerHistoryModal({ timer, mode, now, onClose, onClear }: TimerHistoryModalPropsT): JSX.Element | null {
    const { t } = useTranslation("stopwatch");
    if (!timer) return null;
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={`${t("history")}: ${timer.name || t("timer_unnamed")}`} size="md">
                {({ close }) => <HistoryContent timer={timer} mode={mode} now={now} onClear={onClear} close={close} />}
            </ModalShell>
        </Suspense>
    );
}
