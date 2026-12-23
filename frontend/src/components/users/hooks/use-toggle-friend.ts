"use client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { addFriend, removeFriend } from "../actions"
import { FRIENDS_QUERY_KEY } from "../queries/friends-query"

/** Adds or removes a friend, then reloads the friends list. `mutate({ handle, isFriend })`, `isFriend` is the current state. */
export const useToggleFriend = () => {
    const { token } = useAuth()
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler({ silent: true }) // 401 / 404 only, as before

    const { mutate, isPending } = useMutation({
        mutationKey: ["users", "toggle-friend"],
        mutationFn: ({ handle, isFriend }: { handle: string; isFriend: boolean }) =>
            isFriend ? removeFriend(handle, token) : addFriend(handle, token),
        retry: 0,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY }),
        onError: handleError,
    })

    return { toggleFriend: mutate, isPending }
}
