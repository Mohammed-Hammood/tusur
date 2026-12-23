"use client"
import { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Endpoints } from "@/shared/constants";
import { useRealtimeEvent, type RealtimeEventT } from "@/shared/realtime";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useNotificationsStore } from "../store";
import { fetchNotifications, toNotification, type BackendNotificationT } from "../queries/notifications-api";
import { getNotificationPath, notificationText } from "../lib";

export const NOTIFICATIONS_KEY = [Endpoints.notifications()];

/**
 * Keeps the notifications of the logged in user up to date: loads the newest ones, then applies what the
 * websocket pushes (created, read, deleted, in any tab or device). A new notification also shows a toast,
 * unless the notifications page is open. Mount it once (app/[locale]/_providers/live-updates); the UI reads the store.
 */
export function useNotifications(): void {
  const { t } = useTranslation("notifications");
  const { token } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  // A failed load must not toast; a 401 still logs the user out.
  const handleError = useApiErrorHandler({ silent: true });

  const { data, error } = useQuery({
    queryKey: [...NOTIFICATIONS_KEY, token],
    queryFn: ({ signal }) => fetchNotifications(token, { signal }),
    enabled: !!token,
    retry: false,
    // live through the websocket: reloaded only after a reconnection
    staleTime: Infinity,
  });

  useEffect(() => {
    const store = useNotificationsStore.getState();
    if (!token) store.clearNotifications();
    else if (data) store.setFirstPage(data);
  }, [data, token]);

  useEffect(() => {
    if (error) handleError(error);
  }, [error, handleError]);

  const onNotificationsPage = pathname.endsWith("/notifications");

  const onEvent = useCallback(
    ({ event, payload }: RealtimeEventT) => {
      const store = useNotificationsStore.getState();
      if (event === "socket.reconnected") {
        void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
        return;
      }
      if (!event.startsWith("notification")) return;

      const notification = payload.notification ? toNotification(payload.notification as BackendNotificationT) : null;
      if (event === "notification.created" && notification) {
        store.upsert(notification);
        if (!onNotificationsPage && document.visibilityState === "visible") {
          // an invitation to a game is answered within minutes: the toast leads to the game
          const gamePath = notification.data.match_id ? getNotificationPath(notification) : null;
          toast.info(notificationText(notification, t), {
            toastId: `notification-${notification.id}`,
            ...(gamePath ? { onClick: () => router.push(gamePath) } : {}),
          });
        }
      } else if (event === "notification.updated" && notification) {
        store.upsert(notification);
      } else if (event === "notification.deleted") {
        store.remove((payload.ids as number[]) ?? []);
      } else if (event === "notifications.read") {
        store.markAllRead();
      }
      if (typeof payload.unread === "number") store.setUnread(payload.unread);
    },
    [queryClient, onNotificationsPage, router, t],
  );
  useRealtimeEvent(onEvent);
}

/** Loads the notifications older than the oldest one loaded (the "load more" button). */
export function useLoadOlderNotifications() {
  const { token } = useAuth();
  const handleError = useApiErrorHandler();
  const [loading, setLoading] = useState(false);
  const hasMore = useNotificationsStore((s) => s.has_more);

  const loadOlder = async (): Promise<void> => {
    const { notifications, appendOlder } = useNotificationsStore.getState();
    const oldest = notifications[notifications.length - 1];
    if (!oldest || loading) return;
    setLoading(true);
    try {
      appendOlder(await fetchNotifications(token, { before: oldest.id }));
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  };

  return { loadOlder, hasMore, loading };
}
