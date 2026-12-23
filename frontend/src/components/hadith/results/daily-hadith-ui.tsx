"use client"
import { useTranslation } from "react-i18next"
import { RiSunLine } from "react-icons/ri"
import { useDailyHadith } from "../hooks"
import { useHadithStore } from "../store"
import { HadithCard } from "./hadith-card-ui"

/**
 * The hadith of the day in the chosen book, above the list. Shown only where it helps: the first page of the book,
 * with no search and not among the saved hadith (the page decides). Nothing is shown when it cannot be read.
 */
export function HadithOfTheDay() {
    const { t } = useTranslation("hadith")
    const loaded = useHadithStore((state) => state.loaded)
    const bookKey = useHadithStore((state) => state.bookKey)
    const { data: hadith } = useDailyHadith(loaded ? bookKey : "")
    if (!hadith) return null

    return (
        <section aria-labelledby="hadith-of-the-day" className="flex flex-col gap-2">
            <h2 id="hadith-of-the-day" className="flex items-center gap-2 text-lg font-semibold">
                <RiSunLine className="size-5 text-highlight" aria-hidden />
                {t("daily_title")}
            </h2>
            <HadithCard hadith={hadith} />
        </section>
    )
}
