"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RiDeleteBinLine, RiSearchLine } from "react-icons/ri";
import { CategoryScale, Chart, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from "chart.js";
import type { ChartOptions } from "chart.js";
import { Line } from "react-chartjs-2";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button, Card, Input } from "@/components/shared/shadcn-ui";
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell";
import { getDate, getTime } from "@/shared/lib";
import type { TrackerTypes, TaskTypes } from "@/shared/types";
import { fetchTrackersAnalytics, type TrackerMilliseconds, type TrackersAnalyticsResponse } from "../actions";

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

type PeriodT = "year" | "month" | "week" | "day";

/** Buttons of the periods; the label is a key of progress-tracker.json. */
const PERIODS: { key: PeriodT; label: string }[] = [
    { key: "day", label: "analytics_period_day" },
    { key: "week", label: "analytics_period_week" },
    { key: "month", label: "analytics_period_month" },
    { key: "year", label: "analytics_period_year" },
];

// The chart is drawn on a canvas: it cannot read the dark theme of the modal from CSS, so the colors are set here.
const DARK_TEXT = "#e5e7eb";
const DARK_GRID = "rgba(255, 255, 255, 0.15)";

type TrackerMillisecondsT = TrackerMilliseconds;

export type TrackersAnalyticsFormPropsT = {
    /** "alltrackers": the time of every tracker. "alltasks": the time of the tasks of `tracker`. */
    type: "alltasks" | "alltrackers";
    tracker?: TrackerTypes;
    /** Theme of the modal, used for the colors of the chart. */
    theme?: ModalTheme;
};

type StatCardPropsT = {
    title: string;
    hint?: string;
    action?: ReactNode;
    children: ReactNode;
};

function StatCard({ title, hint, action, children }: StatCardPropsT): JSX.Element {
    return (
        <Card className="flex-1 basis-[240px] overflow-hidden border-primary">
            <div
                className="flex items-center justify-between gap-2 bg-primary px-3 py-1.5 text-primary-foreground"
                title={hint}
            >
                <div className="truncate" dir="auto">
                    {title}
                </div>
                {action}
            </div>
            <div className="flex justify-center p-3 font-mono" dir="ltr">
                {children}
            </div>
        </Card>
    );
}

const formatDuration = (milliseconds: number): string => {
    const { allHours, minutes, seconds } = getTime(milliseconds);
    return `${allHours}:${minutes}:${seconds}`;
};

/** Time spent for a period, as numbers and a chart. Texts live in progress-tracker.json. */
export function TrackersAnalyticsForm({ tracker, type, theme }: TrackersAnalyticsFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const { token } = useAuth();
    const handleError = useApiErrorHandler();

    const [totalMilliseconds, setTotalMilliseconds] = useState<number>(0);
    const [activePeriod, setActivePeriod] = useState<PeriodT | "">("");
    const [limitedPeriod, setLimitedPeriod] = useState<number>(0);
    const [activeTask, setActiveTask] = useState<TaskTypes | null>(null);
    const [tasksCount, setTasksCount] = useState<number>(0);
    const [trackersCount, setTrackersCount] = useState<number>(0);
    const [activeTaskMilliseconds, setActiveTaskMilliseconds] = useState<number>(0);
    const [totalTrackers, setTotalTrackers] = useState<TrackerMillisecondsT[]>([]);
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["progress-tracker", "analytics"],
        mutationFn: (input: { startDate: string; endDate: string }) =>
            fetchTrackersAnalytics({ ...input, type, trackerId: tracker ? tracker.id : 0 }, token),
        retry: 0,
        onSuccess: ({
            limited_period,
            total_milliseconds,
            active_task,
            total_trackers,
            tasks_count,
            trackers_count,
        }: TrackersAnalyticsResponse): void => {
            setTotalMilliseconds(total_milliseconds);
            setLimitedPeriod(limited_period);
            setTotalTrackers(
                total_trackers.map((item) => (typeof item.milliseconds === "number" ? item : { ...item, milliseconds: 0 })),
            );
            setTasksCount(tasks_count);
            setTrackersCount(trackers_count);
            if (active_task) setActiveTask(active_task);
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the numbers are loaded.
    useModalBusy(loading);

    // A task that is running keeps counting on the screen, the server knows its time only up to the request.
    useEffect(() => {
        if (!activeTask) return;

        const start = new Date(activeTask.start).getTime();
        const interval = setInterval(() => setActiveTaskMilliseconds(Date.now() - start), 1000);
        return () => clearInterval(interval);
    }, [activeTask]);

    const handleAnalytics = (period: PeriodT | "any"): void => {
        const date = getDate(new Date().toString());
        const request = (start: string, end: string): void => mutate({ startDate: start, endDate: end });

        if (period === "any") {
            if (!startDate || !endDate) return;
            request(startDate, endDate);
        } else if (period !== activePeriod) {
            const starts: Record<PeriodT, { shown: string; sent: string }> = {
                year: { shown: date.lastYearUTC, sent: date.lastYearUTC },
                month: { shown: date.lastMonthUTC, sent: date.lastMonthUTC },
                week: { shown: date.lastWeekUTC, sent: date.lastWeekUTC },
                day: { shown: date.fullDate, sent: date.lastDayUTC },
            };
            setStartDate(starts[period].shown);
            request(starts[period].sent, date.fullDateUTC);
            setActivePeriod(period);
            setEndDate(date.fullDate);
        } else {
            return;
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        handleAnalytics("any");
    };

    // Removes a tracker from the numbers on the screen only (nothing is deleted).
    const removeTrackerFromTotal = (removed: TrackerMillisecondsT): void => {
        setTotalTrackers((trackers) => trackers.filter((item) => item.id !== removed.id));
        setTotalMilliseconds(
            activeTask && activeTask.tracker === removed.id
                ? totalMilliseconds - removed.milliseconds - activeTaskMilliseconds
                : totalMilliseconds - removed.milliseconds,
        );
        setLimitedPeriod(limitedPeriod - removed.milliseconds);
    };

    const textColor = theme === "dark" ? DARK_TEXT : undefined;
    const gridColor = theme === "dark" ? DARK_GRID : undefined;
    const options: ChartOptions<"line"> = {
        responsive: true,
        plugins: { legend: { position: "top", labels: { color: textColor } } },
        scales: {
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
            y: { ticks: { color: textColor }, grid: { color: gridColor } },
        },
    };

    const chartData = {
        labels: totalTrackers.map((item) => item.title),
        datasets: [
            {
                label: t("analytics_hours"),
                data: totalTrackers.map((item) => parseInt(getTime(item.milliseconds).allHours)),
                borderColor: "rgb(53, 162, 235)",
                backgroundColor: "rgba(53, 162, 235, 0.5)",
            },
        ],
    };

    const isActiveTracker = (id: number): boolean => !!activeTask && id === activeTask.tracker;

    return (
        <form className="flex flex-col items-center gap-4 p-2" onSubmit={handleSubmit}>
            <div className="flex flex-wrap justify-center gap-1" role="group">
                {PERIODS.map(({ key, label }) => (
                    <Button
                        key={key}
                        type="button"
                        size="sm"
                        variant={activePeriod === key ? "default" : "outline"}
                        aria-pressed={activePeriod === key}
                        onClick={() => handleAnalytics(key)}
                    >
                        {t(label)}
                    </Button>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
                <Input
                    required
                    id="analytics-startdate"
                    title={t("analytics_start_date")}
                    aria-label={t("analytics_start_date")}
                    type="date"
                    className="w-auto"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                    required
                    id="analytics-enddate"
                    title={t("analytics_end_date")}
                    aria-label={t("analytics_end_date")}
                    type="date"
                    className="w-auto"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
                <Button type="submit" size="icon" aria-label={t("analytics_search")} title={t("analytics_search")}>
                    <RiSearchLine aria-hidden />
                </Button>
            </div>

            {totalTrackers.length > 0 && (
                <div className="w-full">
                    <Line data={chartData} options={options} />
                </div>
            )}

            {activePeriod !== "" && totalMilliseconds >= 0 && limitedPeriod >= 0 && (
                <div className="flex w-full flex-wrap gap-2">
                    <StatCard title={`${startDate} - ${endDate}`}>
                        {formatDuration(limitedPeriod + activeTaskMilliseconds)}
                    </StatCard>
                    <StatCard title={t(type === "alltrackers" ? "analytics_total_all_trackers" : "analytics_total_all_tasks")}>
                        {formatDuration(totalMilliseconds + activeTaskMilliseconds)}
                    </StatCard>
                    <StatCard title={t("analytics_trackers")} hint={t("analytics_trackers_hint")}>
                        {trackersCount}
                    </StatCard>
                    <StatCard title={t("analytics_tasks")} hint={t("analytics_tasks_hint")}>
                        {tasksCount}
                    </StatCard>
                </div>
            )}

            <div className="flex w-full flex-wrap gap-2">
                {totalTrackers.map((item) => (
                    <StatCard
                        key={item.id}
                        title={item.title}
                        action={
                            <button
                                type="button"
                                className="rounded p-1 hover:bg-primary-foreground/20"
                                title={t("analytics_remove")}
                                aria-label={t("analytics_remove")}
                                onClick={() => removeTrackerFromTotal(item)}
                            >
                                <RiDeleteBinLine aria-hidden />
                            </button>
                        }
                    >
                        {formatDuration(isActiveTracker(item.id) ? item.milliseconds + activeTaskMilliseconds : item.milliseconds)}
                    </StatCard>
                ))}
            </div>
        </form>
    );
}
