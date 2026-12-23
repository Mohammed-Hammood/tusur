"use client";

import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";
import { FavoritesFilters, FavoritesList, useFavoritesQuery } from "@/components/favorites";
import { useAuth } from "@/components/shared/hooks";
import { LoginRequired } from "@/components/shared/login-required";
import { PathBar } from "@/components/shared/path-bar";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";

export default function FavoritesPage() {
    const { t } = useTranslation("favorites");
    const { isAuthenticated } = useAuth();
    const query = useFavoritesQuery();

    if (!isAuthenticated) return <LoginRequired />;

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "favorites", path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="favorites">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>

                    <FavoritesFilters query={query} />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-3">
                    <FavoritesList query={query} />
                </section>
            </SideLayout>
        </main>
    );
}
