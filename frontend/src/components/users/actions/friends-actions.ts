import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

/** The friendship with a user after the change: "friends", "request_sent", "request_received", "none". */
export type FriendResponse = { friendship: string }

/** Sends a friend request to the user `handle`, or accepts the request they sent. */
export const addFriend = (handle: string, token: string | null) =>
    request<FriendResponse>(Endpoints.friendship(handle), { method: "POST", token })

/** Removes a friend, cancels a sent request or declines a received one. */
export const removeFriend = (handle: string, token: string | null) =>
    request<FriendResponse>(Endpoints.friendship(handle), { method: "DELETE", token })
