"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { MoviesQuery } from "@/components/movies"
import { MovieCard, MoviesFilters, MoviesListSkeleton } from "@/components/movies"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { ShareLinkTypes } from "@/shared/types";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

export default function MoviesPage() {
    const { isLoading, isError, refetch, filters, movies, movies_count, setFilters, resetFilters } = MoviesQuery()
    const { limit, page } = filters
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const { t } = useTranslation()

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={movies_count}
            queryset={movies}
            disabled={isLoading}
            appName="movies"
        />
    )

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="movies">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <MoviesFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        moviesCount={movies_count}
                        disabled={isLoading}
                    />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] flex-col gap-3 min-w-0 w-full">
                    {movies_count > limit && pagination}

                    {isLoading
                        ? <MoviesListSkeleton count={Math.min(limit, 5)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="font-medium">{t("error_title")}</p>
                                <p className="text-sm text-muted-foreground">{t("error_hint")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>
                            </div>
                            : movies.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                    <p className="font-medium">{t("empty_title")}</p>
                                    <p className="text-sm text-muted-foreground">{t("empty_hint")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className="flex flex-col gap-3">
                                    {movies.map(movie => (
                                        <MovieCard
                                            movie={movie}
                                            key={`${movie.id}_${movie.slug}`}
                                            setGenre={(genre: string) => setFilters({ ...filters, genre, page: 1 })}
                                            setShareLinkModal={setShareLinkModal}
                                        />
                                    ))}
                                </div>}

                    {!isLoading && movies_count > limit && movies.length > 5 && pagination}
                </section>
            </SideLayout>
        </main>
        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
    </>)
}