"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { toast } from "react-toastify";
import { downloadTrackers, TrackersFileError, TrackersQuery, importTrackers, RecentlyVisitedTrackers, useInvalidateTrackers } from "@/components/progress-tracker";
import {
    TrackerListCard,
    TrackersFilters,
    TrackersListSkeleton,
    AddEditTrackerModal,
    DeleteTrackerModal,
    TrackersAnalyticsModal,
} from "@/components/progress-tracker";
import { QuoteCategories } from "@/components/quotes/constants";
import { LoginRequired } from "@/components/shared/login-required";
import { Pagination } from "@/components/shared/pagination";
import { PathBar } from "@/components/shared/path-bar";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import { Button } from "@/components/shared/shadcn-ui";
import { TrackerTypes } from "@/shared/types";

enum ModalType {
    Add,
    Analytics,
}

function ProgressTrackerPage() {
    const { isAuthenticated, isLoading: isAuthenticating, token } = useAuth()

    const {
        trackers,
        filters,
        trackers_count,
        isLoading,
        setFilters,
        completed_trackers_count,
        trackers_included_in_progress_count,
        resetFilters
    } = TrackersQuery()

    const { page, limit } = filters;

    const [activeModal, setActiveModal] = useState<ModalType | null>(null);
    const [deleteTrackerModal, setDeleteTrackerModal] = useState<null | TrackerTypes>(null);
    const [editTrackerModal, setEditTrackerModal] = useState<null | TrackerTypes>(null);

    const { t, i18n } = useTranslation();
    const handleError = useApiErrorHandler();
    const invalidateTrackers = useInvalidateTrackers();
    const rtl = i18n.dir() === "rtl";

    const exportTrackers = (): void => {
        downloadTrackers(token).catch(handleError);
    };
    const importFile = (text: string): void => {
        importTrackers(text, token)
            .then(({ trackers, tasks }) => {
                void invalidateTrackers();
                toast.success(t("trackers_import_done", { trackers, tasks }), { position: "top-center", rtl });
            })
            .catch((error) => {
                if (error instanceof TrackersFileError) toast.error(t(error.message), { position: "top-center", rtl });
                else handleError(error);
            });
    };

    if (!isAuthenticated && !isAuthenticating) return (<LoginRequired minHeight={150} size={100} />);

    const pagination = (
        <Pagination
            setPage={(page) => setFilters({ ...filters, page })}
            page={page}
            queryset={trackers}
            totalCount={trackers_count}
            limit={limit}
            disabled={isLoading}
        />
    );

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="progress">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <TrackersFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        trackersCount={trackers_count}
                        completedTrackersCount={completed_trackers_count}
                        trackersIncludedInProgressCount={trackers_included_in_progress_count}
                        disabled={isLoading || !isAuthenticated || isAuthenticating}
                        onAdd={() => setActiveModal(ModalType.Add)}
                        onAnalytics={() => setActiveModal(ModalType.Analytics)}
                        onExport={exportTrackers}
                        onImport={importFile}
                    />
                    {/* the trackers this account opened last on this device */}
                    <RecentlyVisitedTrackers />
                </SideColumn>

                <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                    {trackers_count > limit && !isAuthenticating && isAuthenticated && pagination}

                    {isLoading
                        ? <TrackersListSkeleton count={Math.min(limit, 5)} />
                        : trackers.length === 0
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center text-card-foreground">
                                <p className="text-muted-foreground">{t("no_trackers_found")}</p>
                                <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                            </div>
                            : <div className="flex flex-col gap-3">
                                {trackers.map(tracker => (
                                    <TrackerListCard
                                        onTypeClick={(type) => setFilters((current) => ({ ...current, type, page: 1 }))}
                                        onStatusClick={(status) => setFilters((current) => ({ ...current, status, page: 1 }))}
                                        key={tracker.id}
                                        tracker={tracker}
                                        onEdit={setEditTrackerModal}
                                        onDelete={setDeleteTrackerModal}
                                    />
                                ))}
                            </div>}

                    {!isLoading && trackers_count > limit && trackers.length > 4 && pagination}
                </section>
            </SideLayout>
        </main>

        <AddEditTrackerModal
            quoteCategories={QuoteCategories}
            open={activeModal === ModalType.Add}
            onClose={() => setActiveModal(null)}
            redirect
            filters={filters}
        />
        <AddEditTrackerModal
            quoteCategories={QuoteCategories}
            open={!!editTrackerModal}
            onClose={() => setEditTrackerModal(null)}
            tracker={editTrackerModal}
            filters={filters}
        />
        <DeleteTrackerModal
            open={!!deleteTrackerModal}
            onClose={() => setDeleteTrackerModal(null)}
            tracker={deleteTrackerModal}
            filters={filters}
            setFilters={setFilters}
        />
        <TrackersAnalyticsModal
            open={activeModal === ModalType.Analytics}
            onClose={() => setActiveModal(null)}
            type="alltrackers"
        />
    </>)
}
export default ProgressTrackerPage;
