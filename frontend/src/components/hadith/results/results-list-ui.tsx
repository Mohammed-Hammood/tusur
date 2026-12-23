"use client"
import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Pagination } from "@/components/shared/pagination"
import { RiDeleteBinLine } from "react-icons/ri"
import { Button, Input, Skeleton } from "@/components/shared/shadcn-ui"
import { useBookTitle, useSavedHadith, type HadithResultsT } from "../hooks"
import { useHadithViewStore } from "../store"
import { HadithConfirmModal } from "../modals/confirm-modal"
import { searchTerms } from "../lib/highlight"
import { savedHadithMatches } from "../lib/saved-search"
import { HadithCard } from "./hadith-card-ui"

/** One page of the list (or the saved hadith, with "Remove all saved"), with the page buttons above and below it. */
export function HadithResultsList({ results }: { results: HadithResultsT }) {
    const { t } = useTranslation("hadith")
    const savedOnly = useHadithViewStore((state) => state.savedOnly)
    const query = useHadithViewStore((state) => state.query)
    // the saved hadith have their own search (in the browser, over everything shown and the notes)
    const [savedQuery, setSavedQuery] = useState("")
    const terms = useMemo(() => searchTerms(savedOnly ? savedQuery : query), [savedOnly, savedQuery, query])
    const { ids: savedIds, inAccount, clear: clearSaved, noteOf } = useSavedHadith()
    const bookTitle = useBookTitle()
    const [isClearOpen, setClearOpen] = useState(false)
    const savedCount = savedIds.length
    const { items: listed, total, page, pageSize, setPage, paged, isLoading, isChangingPage, isError, retry } = results
    const items = savedOnly && terms.length > 0
        ? listed.filter((hadith) => savedHadithMatches(hadith, terms, noteOf(hadith.id), [bookTitle({ key: hadith.bookKey, title: hadith.bookTitle })]))
        : listed
    const listTop = useRef<HTMLDivElement>(null)

    /** Another page: back to the top of the list, so it is read from its first hadith. */
    const goTo = (target: number) => {
        setPage(target - 1)
        listTop.current?.scrollIntoView({ block: "start", behavior: "smooth" })
    }
    const pagination = paged && !isLoading && (
        <Pagination page={page + 1} limit={pageSize} totalCount={total} setPage={goTo} disabled={isChangingPage} />
    )

    return (
        <div ref={listTop} className="flex scroll-mt-20 flex-col gap-4" aria-busy={isLoading || isChangingPage}>
            {savedOnly && (
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-xl font-semibold">{t("action_saved", { count: savedCount })}</h2>
                        <p className="text-sm text-muted-foreground">{t(inAccount ? "saved_in_account" : "saved_on_device")}</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" className="gap-2" disabled={savedCount === 0} onClick={() => setClearOpen(true)}>
                        <RiDeleteBinLine className="size-4" aria-hidden />{t("action_clear_saved")}
                    </Button>
                    <HadithConfirmModal
                        open={isClearOpen}
                        onClose={() => setClearOpen(false)}
                        title={t("clear_saved_title")}
                        message={t(inAccount ? "clear_saved_message_account" : "clear_saved_message", { count: savedCount })}
                        confirmLabel={t("action_clear_saved")}
                        onConfirm={() => void clearSaved()}
                    />
                    {savedCount > 0 && (
                        <Input
                            type="search"
                            dir="auto"
                            value={savedQuery}
                            maxLength={100}
                            onChange={(event) => setSavedQuery(event.target.value)}
                            placeholder={t("saved_search_placeholder")}
                            aria-label={t("saved_search_label")}
                            className="w-full"
                        />
                    )}
                </div>
            )}

            {isError && (
                <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground">
                    {t("error_load")}
                    <Button type="button" variant="outline" size="sm" onClick={retry}>{t("retry")}</Button>
                </div>
            )}

            {isLoading && (
                <div className="flex flex-col gap-4">
                    <Skeleton className="h-64 w-full rounded-lg" />
                    <Skeleton className="h-64 w-full rounded-lg" />
                </div>
            )}

            {!isLoading && !isError && items.length === 0 && (
                <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
                    {savedOnly && savedCount === 0 ? t("no_saved") : savedOnly && terms.length > 0 ? t("no_saved_matches") : t("no_results")}
                </p>
            )}

            {pagination}
            <div className={isChangingPage ? "flex flex-col gap-4 opacity-60 transition-opacity" : "flex flex-col gap-4"}>
                {items.map((hadith) => <HadithCard key={hadith.id} hadith={hadith} highlight={terms} />)}
            </div>
            {pagination}
        </div>
    )
}
