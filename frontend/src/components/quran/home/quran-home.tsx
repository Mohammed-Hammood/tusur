"use client";
import { SurahList, ContinueReading, HomeHeader } from "../surah";

export function QuranHome() {
    return (
        <div className="flex flex-col gap-6">
            <HomeHeader />
            <ContinueReading />
            <SurahList />
        </div>
    );
}
