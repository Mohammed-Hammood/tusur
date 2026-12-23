"use client";

import {
    CalendarControlsCard,
    CalendarDayDetails,
    CalendarFiltersCard,
    CalendarMonth,
    CalendarMonthEvents,
    CalendarSettingsCard,
    CalendarSummaryCard,
    CalendarTitleCard,
    useCalendarLoad,
    useMonthEvents,
} from "@/components/calendar";
import { PathBar } from "@/components/shared/path-bar";
import { SideColumn, SideLayout } from "@/components/shared/side-card";

export default function CalendarPage() {
    useCalendarLoad();
    const { grid, byDay, monthEvents } = useMonthEvents();

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <CalendarTitleCard />
                    <CalendarSummaryCard />
                    <CalendarControlsCard />
                    <CalendarFiltersCard count={monthEvents.length} />
                    <CalendarSettingsCard />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <CalendarMonth grid={grid} byDay={byDay} />
                    <CalendarDayDetails byDay={byDay} />
                    <CalendarMonthEvents events={monthEvents} />
                </section>
            </SideLayout>
        </main>
    );
}
