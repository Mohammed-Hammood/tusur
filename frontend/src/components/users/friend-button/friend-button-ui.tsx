"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { RiTimeLine, RiUserAddLine, RiUserFollowFill, RiUserUnfollowLine } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import type { FriendshipStateT } from "@/shared/types"
import { addFriend, removeFriend } from "../actions/friends-actions"
import { FRIENDS_QUERY_KEY } from "../queries/friends-query"

/** How long "Remove friend?" waits for the second click. */
const CONFIRM_MS = 3000

type Props = {
    /** The handle of the other user (the address of their profile). */
    handle: string
    /** The friendship when the card or the page was loaded. */
    friendship: FriendshipStateT
    size?: "sm" | "default"
    className?: string
}

/**
 * Add / remove a friend, with every step of a friend request:
 * - none: "Add friend" (sends a request; the other user gets a notification);
 * - request_sent: "Request sent" (a click cancels it);
 * - request_received: "Accept" and "Decline";
 * - friends: "Friends" (a click, then a second one to confirm, removes the friend).
 * Texts live in users.json.
 */
export function FriendButton({ handle, friendship, size = "sm", className }: Props) {
    const { t } = useTranslation("users")
    const { token } = useAuth()
    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()
    // the server's answer replaces the loaded state; a new card / page (another key) starts from its own state
    const [state, setState] = useState<FriendshipStateT>(friendship)
    const [confirmRemove, setConfirmRemove] = useState(false)

    const { mutate, isPending } = useMutation({
        mutationKey: ["users", "friendship", handle],
        mutationFn: (add: boolean) => (add ? addFriend(handle, token) : removeFriend(handle, token)),
        retry: 0,
        onSuccess: ({ friendship: next }) => {
            setState(next as FriendshipStateT)
            setConfirmRemove(false)
            // the friends list, the users lists and the profile pages show the friendship
            void queryClient.invalidateQueries({ queryKey: FRIENDS_QUERY_KEY })
            void queryClient.invalidateQueries({
                predicate: ({ queryKey }) => typeof queryKey[0] === "string" && /\/profiles(\/|\?|$)/.test(queryKey[0]),
            })
        },
        onError: handleError,
    })

    if (state === "self") return null

    const remove = () => {
        if (!confirmRemove) {
            setConfirmRemove(true)
            setTimeout(() => setConfirmRemove(false), CONFIRM_MS)
            return
        }
        mutate(false)
    }

    if (state === "request_received") {
        return (
            <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>
                <Button type="button" size={size} className="gap-1.5" disabled={isPending} onClick={() => mutate(true)}>
                    <RiUserFollowFill aria-hidden /> {t("friend_accept")}
                </Button>
                <Button type="button" size={size} variant="ghost" disabled={isPending} onClick={() => mutate(false)}>
                    {t("friend_decline")}
                </Button>
            </span>
        )
    }

    if (state === "request_sent") {
        return (
            <Button
                type="button"
                size={size}
                variant="outline"
                className={cn("gap-1.5", className)}
                disabled={isPending}
                onClick={() => mutate(false)}
                title={t("friend_cancel_request")}
            >
                <RiTimeLine aria-hidden /> {t("friend_request_sent")}
            </Button>
        )
    }

    if (state === "friends") {
        return (
            <Button
                type="button"
                size={size}
                variant={confirmRemove ? "destructive" : "secondary"}
                className={cn("gap-1.5", className)}
                disabled={isPending}
                onClick={remove}
                title={t("friend_remove")}
            >
                {confirmRemove
                    ? <><RiUserUnfollowLine aria-hidden /> {t("friend_remove_confirm")}</>
                    : <><RiUserFollowFill aria-hidden /> {t("friends_badge")}</>}
            </Button>
        )
    }

    return (
        <Button type="button" size={size} variant="outline" className={cn("gap-1.5", className)} disabled={isPending} onClick={() => mutate(true)}>
            <RiUserAddLine aria-hidden /> {t("add_friend")}
        </Button>
    )
}
