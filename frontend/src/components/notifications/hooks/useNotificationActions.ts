"use client";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { deleteNotification, deleteReadNotifications, markAllNotificationsAsRead, setNotificationRead } from "../actions";
import { useNotificationsStore } from "../store";
import type { NotificationTypes } from "../types";

/**
 * Mark as read / delete. The list changes at once (optimistic update); when the API refuses, the previous
 * list comes back and the error is shown. The other tabs follow at their next check (useNotifications).
 */
export function useNotificationActions() {
    const { token } = useAuth();
    const handleError = useApiErrorHandler();

    /** Applies `change` now and runs `request`; on failure the state from before comes back. */
    const optimistic = async (change: () => void, request: () => Promise<unknown>): Promise<void> => {
        const store = useNotificationsStore.getState();
        const snapshot = store.snapshot();
        change();
        try {
            await request();
        } catch (error) {
            store.restore(snapshot);
            handleError(error);
        }
    };

    const markAsRead = (notification: NotificationTypes): void => {
        if (notification.is_read) return;
        const store = useNotificationsStore.getState();
        void optimistic(
            () => {
                store.upsert({ ...notification, is_read: true });
                store.setUnread(Math.max(0, store.unread_notifications_count - 1));
            },
            () => setNotificationRead(notification.id, true, token),
        );
    };

    const markAllAsRead = (): void => {
        const store = useNotificationsStore.getState();
        if (store.unread_notifications_count === 0) return;
        void optimistic(store.markAllRead, () => markAllNotificationsAsRead(token));
    };

    const removeNotification = (notification: NotificationTypes): void => {
        const store = useNotificationsStore.getState();
        void optimistic(
            () => {
                store.remove([notification.id]);
                // a notification that was already read is not in the unread count
                if (!notification.is_read) store.setUnread(Math.max(0, store.unread_notifications_count - 1));
            },
            () => deleteNotification(notification.id, token),
        );
    };

    const removeRead = (): void => {
        const store = useNotificationsStore.getState();
        const readIds = store.notifications.filter((n) => n.is_read).map((n) => n.id);
        void optimistic(() => store.remove(readIds), () => deleteReadNotifications(token));
    };

    return { markAsRead, markAllAsRead, removeNotification, removeRead };
}
