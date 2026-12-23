"use client"

import {
    HadithBookCounts,
    HadithContinueReading,
    HadithFiltersCard,
    HadithGoTo,
    HadithOfTheDay,
    HadithResultsList,
    HadithSettingsCard,
    HadithTitleCard,
    HadithTranslationProgressCard,
    useHadithLoad,
    useHadithResults,
    useKnownBook,
    useMoveDeviceSavedToAccount,
    useUrlFilters,
} from "@/components/hadith"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { useHadithViewStore } from "@/components/hadith/store"

export default function HadithPage() {
    useHadithLoad()
    useKnownBook()
    useUrlFilters()
    useMoveDeviceSavedToAccount()
    const results = useHadithResults()
    // above the first page of the book only: not while searching or reading the saved hadith
    const browsing = useHadithViewStore((state) => !state.savedOnly && !state.query && !state.allBooks)
    const allBooks = useHadithViewStore((state) => state.allBooks && !state.savedOnly)
    const savedOnly = useHadithViewStore((state) => state.savedOnly)

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <HadithTitleCard />
                    <HadithFiltersCard count={results.total} />
                    <HadithSettingsCard />
                    <HadithTranslationProgressCard />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    {!allBooks && !savedOnly && <HadithGoTo />}
                    {browsing && results.page === 0 && <HadithContinueReading />}
                    {browsing && results.page === 0 && <HadithOfTheDay />}
                    {allBooks && <HadithBookCounts />}
                    <HadithResultsList results={results} />
                </section>
            </SideLayout>
        </main>
    )
}
