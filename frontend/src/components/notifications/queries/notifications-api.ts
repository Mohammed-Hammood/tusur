import { request } from "@/shared/api/request"
import { toPublicProfile, type BackendAuthorT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { NotificationTypes } from "../types"

export type BackendNotificationT = Omit<NotificationTypes, "actor"> & { actor: BackendAuthorT | null }

export type NotificationsPageT = {
    items: NotificationTypes[]
    /** How many match (here: all of them, or the ones older than `before`). */
    count: number
    unread: number
}

export const toNotification = (n: BackendNotificationT): NotificationTypes => ({
    ...n,
    actor: n.actor ? toPublicProfile(n.actor) : null,
})

/** The newest notifications of the logged in user, or (with `before`) the ones older than that id. */
export const fetchNotifications = async (
    token: string | null,
    { before, signal }: { before?: number; signal?: AbortSignal } = {},
): Promise<NotificationsPageT> => {
    const page = await request<{ items: BackendNotificationT[]; count: number; unread: number }>(
        Endpoints.notifications({ before }),
        { token, signal },
    )
    return { ...page, items: page.items.map(toNotification) }
}
