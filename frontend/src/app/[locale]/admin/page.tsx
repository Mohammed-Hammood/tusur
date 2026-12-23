"use client"
import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { VisitorsQuery } from "@/components/admin";
import {
    VisitorCard,
    VisitorsFilters,
    VisitorsListSkeleton,
    VisitorDeleteModal,
    BackupCard,
    VisitStats,
    WebVitals,
    ClientErrors,
    LanguagesImportCard,
    ProvidersLinkCard,
} from "@/components/admin";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { Button } from "@/components/shared/shadcn-ui";
import type { AdminVisitorT } from "@/components/admin/queries/visitors-api";
import { SideColumn, SideLayout } from "@/components/shared/side-card"

export default function VisitorsPage() {
    const {
        visitors,
        filters,
        visitors_count,
        total_visitors_without_filters,
        isLoading,
        summary,
        setFilters,
        refetch,
        resetFilters
    } = VisitorsQuery()
    const { limit, page } = filters;
    const [deleteModal, setDeleteModal] = useState<null | AdminVisitorT>(null);
    const router = useRouter();
    const { isAdmin, profile } = useAuth()
    const { t } = useTranslation()

    useLayoutEffect(() => {
        if (!isAdmin) router.replace("/")
    }, [isAdmin, router])

    if (!isAdmin) return null

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={visitors_count}
            queryset={visitors}
            disabled={isLoading}
        />
    );

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <VisitorsFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        visitorsCount={visitors_count}
                        totalCount={total_visitors_without_filters}
                        summary={summary}
                        disabled={isLoading}
                    />
                    {/* the accounts and profiles as a JSON file, and their import */}
                    {/* the site's own courses of the languages app, from a JSON file */}
                    <LanguagesImportCard />
                    {/* the outside services of the site, on their own page */}
                    <ProvidersLinkCard />
                    {/* the whole data of the site: superusers only */}
                    {profile?.user.is_superuser && <BackupCard />}
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] flex-col gap-3 min-w-0 w-full">
                    {/* the visits of the site, above the list of the visitors */}
                    <VisitStats />
                    {/* how fast the pages are in the visitors' browsers, and their JavaScript errors */}
                    <WebVitals />
                    <ClientErrors />
                    {visitors_count > limit && pagination}

                    {isLoading
                        ? <VisitorsListSkeleton count={Math.min(limit, 5)} />
                        : visitors.length === 0
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="text-muted-foreground">{t("no_visitors_found")}</p>
                                <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                            </div>
                            : <div className="flex flex-col gap-3">
                                {visitors.map(item => (
                                    <VisitorCard
                                        key={item.uuid}
                                        visitor={item}
                                        setDeleteModal={setDeleteModal}
                                    />
                                ))}
                            </div>}

                    {!isLoading && visitors_count > limit && visitors.length >= 5 && pagination}
                </section>
            </SideLayout>
        </main>
        <VisitorDeleteModal
            open={!!deleteModal}
            onClose={() => setDeleteModal(null)}
            visitor={deleteModal}
            filters={filters}
            onDelete={refetch}
        />
    </>)
}
