"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiArrowRightSLine, RiBookOpenLine } from "react-icons/ri"
import { AppRoutes } from "@/shared/routes"
import { useBookTitle, useBooks } from "../hooks"
import { useHadithStore } from "../store"

/** A link back to the last hadith opened in the chosen book, when there is one. */
export function HadithContinueReading() {
    const { t } = useTranslation("hadith")
    const bookTitle = useBookTitle()
    const place = useHadithStore((state) => (state.loaded ? state.lastRead[state.bookKey] : undefined))
    const bookKey = useHadithStore((state) => state.bookKey)
    const { data: books } = useBooks()
    if (!place) return null
    const title = bookTitle({ key: bookKey, title: books?.find((book) => book.key === bookKey)?.title ?? "" })

    return (
        <Link
            href={AppRoutes.hadith_item({ book: bookKey, number: place.number })}
            className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-card-foreground hover:border-card-foreground"
        >
            <RiBookOpenLine className="size-5 shrink-0 text-highlight" aria-hidden />
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{t("continue_reading")}</span>
                <span className="truncate text-muted-foreground">{title ? `${title} · ` : ""}{place.reference || place.number}</span>
            </span>
            <RiArrowRightSLine className="size-5 shrink-0 rtl:rotate-180" aria-hidden />
        </Link>
    )
}
