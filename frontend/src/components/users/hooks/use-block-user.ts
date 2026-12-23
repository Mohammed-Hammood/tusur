"use client"
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import { blockUser, unblockUser } from "../actions"

/** What a block changes: the users, the posts, the chats, the notifications and the comments of the articles. */
const CHANGED_PATHS = ["profiles", "posts", "chat", "notifications"].map((path) => `${Endpoints.apiURL}/${path}`)
const isChanged = ([key]: QueryKey): boolean =>
    typeof key === "string" && (key === "article-comments" || CHANGED_PATHS.some((path) => key.startsWith(path)))

type Options = {
    /** `blocked`: the new state. Called before the lists reload. */
    onDone?: (blocked: boolean) => void
}

/** Blocks or unblocks a user, then reloads what the block shows or hides. `mutate({ handle, block })` */
export const useBlockUser = ({ onDone }: Options = {}) => {
    const { token } = useAuth()
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    const { mutate, isPending } = useMutation({
        mutationKey: ["users", "block"],
        mutationFn: ({ handle, block }: { handle: string; block: boolean }) =>
            block ? blockUser(handle, token) : unblockUser(handle, token),
        retry: 0,
        onSuccess: ({ blocked }, { handle }) => {
            onDone?.(blocked)
            // the page of this user: its saved copy must not be shown any more (a failed reload would keep it)
            void queryClient.resetQueries({ queryKey: [Endpoints.profileByHandle(handle)] })
            void queryClient.invalidateQueries({ predicate: ({ queryKey }) => isChanged(queryKey) })
        },
        onError: handleError,
    })

    return { mutate, isPending }
}
