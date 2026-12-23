"use client"
import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { fetchFreshHadith } from "../api/hadith-api"
import { RiArrowLeftSLine, RiArrowRightSLine, RiListUnordered, RiTranslate2 } from "react-icons/ri"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { useBookTitle, useHadithLoad, useMoveDeviceSavedToAccount, useNextUntranslated, useSectionTitle } from "../hooks"
import { TRANSLATION_NAME } from "../constants"
import { hadithListUrl } from "../lib/url-filters"
import { useHadithStore } from "../store"
import { HadithCard } from "../results"
import { HadithSettingsCard, HadithTitleCard, HadithTranslationProgressCard } from "../side-cards"
import type { HadithT } from "../types"

type Props = {
    hadith: HadithT
    previous: HadithT | null
    next: HadithT | null
}

const NAV_LINK = "inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-2 text-sm text-card-foreground hover:border-card-foreground"

/** The page of one hadith: the card, the way back to its chapter, and the hadith before and after it. */
export function HadithItemPage({ hadith: rendered, previous, next }: Props) {
    // admins see the hadith as the API has it now (the server-rendered page may be up to an hour old)
    const { isAdmin } = useAuth()
    const { data: fresh } = useQuery({
        queryKey: ["hadith-fresh", rendered.id],
        queryFn: ({ signal }) => fetchFreshHadith(rendered, signal),
        enabled: isAdmin,
    })
    const hadith = (isAdmin && fresh) || rendered
    const { t, i18n } = useTranslation("hadith")
    const router = useRouter()
    const bookTitle = useBookTitle()
    const sectionTitle = useSectionTitle()
    useHadithLoad()
    useMoveDeviceSavedToAccount()
    // remembered once the saved data is read (before, it would be replaced by what is read)
    const loaded = useHadithStore((state) => state.loaded)
    const setLastRead = useHadithStore((state) => state.setLastRead)
    useEffect(() => {
        if (loaded) setLastRead(hadith.bookKey, { number: hadith.number, reference: hadith.reference })
    }, [loaded, setLastRead, hadith.bookKey, hadith.number, hadith.reference])

    const title = bookTitle({ key: hadith.bookKey, title: hadith.bookTitle })
    const chapter = sectionTitle(hadith.bookKey, { id: hadith.sectionId, title: hadith.sectionTitle })
    const linkOf = (item: HadithT) => AppRoutes.hadith_item({ book: item.bookKey, number: item.number })
    const previousPath = previous && linkOf(previous)
    const nextPath = next && linkOf(next)
    // ← and → open the hadith before and after, as the links sit on the screen (swapped in right-to-left languages)
    const rtl = i18n.dir() === "rtl"
    // admins translating: straight on to the next hadith still without the translation of the settings
    const untranslated = useNextUntranslated()
    const [leftKeyPath, rightKeyPath] = rtl ? [nextPath, previousPath] : [previousPath, nextPath]

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
            const target = event.target as HTMLElement | null
            // not while typing, nor inside an open dialog (share, edit...)
            if (target?.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog']")) return
            const path = event.key === "ArrowLeft" ? leftKeyPath : event.key === "ArrowRight" ? rightKeyPath : null
            if (!path) return
            event.preventDefault()
            router.push(path)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [leftKeyPath, rightKeyPath, router])

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[
                { title, path: AppRoutes.hadith_book(hadith.bookKey) },
                { title: hadith.reference || hadith.number, path: "" },
            ]} />
            <SideLayout>
                <SideColumn>
                    <HadithTitleCard />
                    <HadithSettingsCard />
                    <HadithTranslationProgressCard />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <HadithCard hadith={hadith} linkToPage={false} />

                    <nav aria-label={t("item_nav_label")} className="flex flex-wrap items-center justify-between gap-2">
                        {previous ? (
                            <Link href={linkOf(previous)} rel="prev" className={NAV_LINK} aria-keyshortcuts={rtl ? "ArrowRight" : "ArrowLeft"} title={t("item_key_hint")}>
                                <RiArrowLeftSLine className="size-4 rtl:-scale-x-100" aria-hidden />{t("item_previous")}
                            </Link>
                        ) : <span />}
                        <Link href={hadithListUrl({ book: hadith.bookKey, section: hadith.sectionId })} className={NAV_LINK}>
                            <RiListUnordered className="size-4" aria-hidden />{chapter ? t("item_open_chapter", { chapter }) : t("item_open_book", { book: title })}
                        </Link>
                        {next ? (
                            <Link href={linkOf(next)} rel="next" className={NAV_LINK} aria-keyshortcuts={rtl ? "ArrowLeft" : "ArrowRight"} title={t("item_key_hint")}>
                                {t("item_next")}<RiArrowRightSLine className="size-4 rtl:-scale-x-100" aria-hidden />
                            </Link>
                        ) : <span />}
                    </nav>

                    {isAdmin && untranslated.language && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button type="button" className={NAV_LINK} disabled={untranslated.status === "finding"} onClick={() => void untranslated.open(hadith.bookKey, hadith.number)}>
                                <RiTranslate2 className="size-4" aria-hidden />{t("progress_next_here", { language: TRANSLATION_NAME[untranslated.language] })}
                            </button>
                            <span role="status" className="text-xs text-muted-foreground">
                                {untranslated.status === "done" && t("progress_all_done", { language: TRANSLATION_NAME[untranslated.language] })}
                                {untranslated.status === "error" && t("error_load")}
                            </span>
                        </div>
                    )}
                </section>
            </SideLayout>
        </main>
    )
}
