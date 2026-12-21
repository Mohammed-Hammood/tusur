import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

/** Marks a notification as read (or unread again). */
export const setNotificationRead = (notificationId: number, isRead: boolean, token: string | null) =>
    request<unknown>(Endpoints.notification(notificationId), { method: "PATCH", body: { is_read: isRead }, token })

export const markAllNotificationsAsRead = (token: string | null) =>
    request<void>(Endpoints.notificationsReadAll, { method: "POST", token })

export const deleteNotification = (notificationId: number, token: string | null) =>
    request<void>(Endpoints.notification(notificationId), { method: "DELETE", token })

/** Deletes every notification that was read. */
export const deleteReadNotifications = (token: string | null) =>
    request<void>(Endpoints.notifications(), { method: "DELETE", token })
