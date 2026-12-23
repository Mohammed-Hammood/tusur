"use client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import type { FavoriteObjectTypes } from "@/shared/types"
import { removeFavorite } from "../actions"

/** Delete button of the favorites page: removes the item, then every cached favorites list reloads. */
export function useRemoveFavorite() {
    const { token } = useAuth()
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    const { mutate, isPending, variables } = useMutation({
        mutationKey: ["favorites", "remove"],
        mutationFn: (item: FavoriteObjectTypes) => removeFavorite(item, token),
        retry: 0,
        onSuccess: () => queryClient.invalidateQueries({
            predicate: ({ queryKey }) => typeof queryKey[0] === "string" && queryKey[0].startsWith(Endpoints.favoritesBase),
        }),
        onError: handleError,
    })

    return {
        removeFavorite: mutate,
        /** id of the favorite that is being removed (its button shows it is busy). */
        removingId: isPending ? variables?.id : undefined,
    }
}
