"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { BooksQuery } from "@/components/books"
import { BookCard, BooksFilters, BooksListSkeleton } from "@/components/books"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { ShareLinkTypes } from "@/shared/types";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

export default function BooksPage() {
    const { isLoading, isError, refetch, filters, books, books_count, setFilters, resetFilters } = BooksQuery()
    const { limit, page } = filters
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const { t } = useTranslation()

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={books_count}
            queryset={books}
            disabled={isLoading}
            appName="books"
        />
    )

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="books">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <BooksFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        booksCount={books_count}
                        disabled={isLoading}
                    />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] flex-col gap-3 min-w-0 w-full">
                    {books_count > limit && pagination}

                    {isLoading
                        ? <BooksListSkeleton count={Math.min(limit, 5)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="font-medium">{t("error_title")}</p>
                                <p className="text-sm text-muted-foreground">{t("error_hint")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>
                            </div>
                            : books.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                    <p className="font-medium">{t("empty_title")}</p>
                                    <p className="text-sm text-muted-foreground">{t("empty_hint")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className="flex flex-col gap-3">
                                    {books.map(book => (
                                        <BookCard
                                            book={book}
                                            key={`${book.library}_${book.id}`}
                                            setQuery={(query: string) => setFilters({ ...filters, query, page: 1 })}
                                            setShareLinkModal={setShareLinkModal}
                                        />
                                    ))}
                                </div>}

                    {!isLoading && books_count > limit && books.length > 5 && pagination}
                </section>
            </SideLayout>
        </main>
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
    </>)
}