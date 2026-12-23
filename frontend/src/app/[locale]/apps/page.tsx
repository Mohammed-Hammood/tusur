"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { AppsQuery, AppsFilters, AppGridCard, RecentApps } from "@/components/apps";
import {
    Button,
    Card,
    CardDescription,
    CardTitle,
} from "@/components/shared/shadcn-ui"
import {
    SocialShareModal,
    Pagination,
    PathBar
} from "@/components/shared";
import { TApp } from "@/shared/types";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"


function AppsPage() {
    const { t } = useTranslation("apps");
    const { filters, apps, appsCount, setFilters, resetFilters } = AppsQuery();
    const [shareLinkModal, setShareLinkModal] = useState<TApp | null>(null);

    const { limit, page } = filters;

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={appsCount}
            queryset={apps}
        />
    );

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar />

                <SideLayout>
                    <SideColumn aria-label={t("filters_label")}>
                        <SideCard className="gap-1">
                            <h1 className="text-2xl font-bold tracking-tight">{t("page_title")}</h1>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>
                        <AppsFilters
                            filters={filters}
                            setFilters={setFilters}
                            appsCount={appsCount}
                            resetFilters={resetFilters}
                        />
                        <RecentApps />
                    </SideColumn>

                    <section className="flex w-full min-w-0 flex-1 flex-col gap-3">
                        {appsCount > limit && pagination}

                        {apps.length > 0 ? (
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-5">
                                {apps.map((item) => (
                                    <AppGridCard key={item.id} app={item} onShare={setShareLinkModal} />
                                ))}
                            </div>
                        ) : (
                            <Card className="flex flex-col items-center gap-3 border-dashed bg-card text-card-foreground px-6 py-12 text-center shadow-none">
                                <Search className="h-8 w-8 text-muted-foreground" />
                                <CardTitle className="text-lg">{t("no_apps")}</CardTitle>
                                <CardDescription>
                                    {t("no_apps_hint")}
                                </CardDescription>
                                <Button type="button" variant="outline" onClick={resetFilters}>
                                    {t("reset_filters")}
                                </Button>
                            </Card>
                        )}

                        {appsCount > limit && apps.length > 5 && pagination}
                    </section>
                </SideLayout>
            </main>

            <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        </>
    );
}

export default AppsPage;