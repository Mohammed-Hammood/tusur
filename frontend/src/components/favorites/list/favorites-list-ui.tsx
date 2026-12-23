"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiHeart3Line } from "react-icons/ri"
import { Pagination } from "@/components/shared/pagination"
import { Button } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { FavoriteCard, FavoritesListSkeleton } from "../favorite-card"
import { useRemoveFavorite } from "../hooks"
import type { FavoritesQueryT } from "../queries"

/** The main column: the favorites of the page, the pagination and the empty states. */
export function FavoritesList({ query }: { query: FavoritesQueryT }) {
    const { t } = useTranslation("favorites")
    const { favorites, total, filters, setFilters, resetFilters, isLoading, isEmpty } = query
    const { removeFavorite, removingId } = useRemoveFavorite()
    const { page, limit } = filters

    if (isLoading) return <FavoritesListSkeleton count={Math.min(limit, 5)} />

    if (isEmpty || favorites.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-8 text-center text-card-foreground">
                <RiHeart3Line aria-hidden className="size-10 text-highlight" />
                <p className="font-medium">{isEmpty ? t("no_favorites_yet") : t("no_favorites_found")}</p>
                <p className="text-sm text-muted-foreground">{isEmpty ? t("no_favorites_yet_hint") : t("no_favorites_hint")}</p>
                {isEmpty
                    ? <Button asChild><Link href={AppRoutes.apps}>{t("browse_apps")}</Link></Button>
                    : <Button type="button" variant="outline" onClick={resetFilters}>{t("reset_filters")}</Button>}
            </div>
        )
    }

    const pagination = total > limit && (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters((f) => ({ ...f, page }))}
            limit={limit}
            totalCount={total}
            queryset={favorites}
            appName="favorites"
        />
    )

    return (
        <>
            {pagination}
            <ul className="flex flex-col gap-3">
                {favorites.map((item) => (
                    <li key={item.id}>
                        <FavoriteCard item={item} onDelete={() => removeFavorite(item)} deleting={removingId === item.id} />
                    </li>
                ))}
            </ul>
            {favorites.length >= 4 && pagination}
        </>
    )
}
