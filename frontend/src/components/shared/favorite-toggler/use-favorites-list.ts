"use client"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import type { FavoriteObjectTypes } from "@/shared/types"
import { fetchFavorites } from "./favorites-api"

const EMPTY: FavoriteObjectTypes[] = []

/**
 * Every favorite of the logged in user (every page of 100), shared by the hearts of the cards, the favorites page
 * and the saved hadith.
 * Nothing is fetched for a visitor who is not logged in.
 */
export function useFavoritesList() {
    const { token } = useAuth()
    const url = Endpoints.favorites()

    const { data, isPending, isFetching } = useQuery({
        queryKey: [url],
        queryFn: () => fetchFavorites({ token }),
        enabled: !!token,
    })

    return {
        favorites: data?.favoritesList ?? EMPTY,
        /** True until the first answer arrives (false for a visitor who is not logged in). */
        isLoading: !!token && isPending,
        isFetching,
    }
}
