"use client"
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { Endpoints } from "@/shared/constants";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useNotificationsStore } from "../store";
import { fetchNotifications } from "../queries/notifications-api";
import { notificationText } from "../lib";
import { openNotificationsSocket } from "../lib/notifications-socket";

export const NOTIFICATIONS_KEY = [Endpoints.notifications()];

/**
 * Keeps the notifications of the logged in user up to date in real time: the server pushes every change through
 * a websocket, and only then are the newest notifications loaded again (no polling). After a lost connection the
 * socket reconnects and the list is loaded once to catch up. A notification that arrives shows a toast, unless
 * the notifications page is open.
 * Mount it once (app/[locale]/_providers/notifications-sync); the UI reads the store.
 */
export function useNotifications(): void {
  const { t } = useTranslation("notifications");
  const { token } = useAuth();
  const pathname = usePathname();
  // A failed load must not toast; a 401 still logs the user out.
  const handleError = useApiErrorHandler({ silent: true });
  /** The newest notification already known (null: nothing loaded yet, so the first load shows no toasts). */
  const newestSeen = useRef<number | null>(null);
  const queryClient = useQueryClient();
  const queryKey = [...NOTIFICATIONS_KEY, token];

  useEffect(() => {
    if (!token) return;
    const key = [...NOTIFICATIONS_KEY, token];
    let first = true;
    let reconnect = false;
    const close = openNotificationsSocket(Endpoints.notificationsSocket, token, {
      onUnread: () => {
        // the first event only says "connected" (the list was just loaded)
        if (first) {
          first = false;
          return;
        }
        void queryClient.invalidateQueries({ queryKey: key, exact: true });
      },
      onConnection: (connected) => {
        // back after a break: catch up with what changed meanwhile
        if (connected && reconnect) void queryClient.invalidateQueries({ queryKey: key, exact: true });
        if (connected) reconnect = true;
        else first = true;
      },
    });
    return close;
  }, [token, queryClient]);

  const { data, error } = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchNotifications(token, { signal }),
    enabled: !!token,
    retry: false,
    // the socket says when something changed: no polling, no reload on focus
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const onNotificationsPage = pathname.endsWith("/notifications");

  useEffect(() => {
    const store = useNotificationsStore.getState();
    if (!token) {
      newestSeen.current = null;
      store.clearNotifications();
      return;
    }
    if (!data) return;
    const previous = newestSeen.current;
    if (previous !== null && !onNotificationsPage && document.visibilityState === "visible") {
      // oldest first, so the newest toast is on top
      for (const notification of data.items.filter((n) => n.id > previous && !n.is_read).reverse()) {
        toast.info(notificationText(notification, t), { toastId: `notification-${notification.id}` });
      }
    }
    newestSeen.current = Math.max(previous ?? 0, ...data.items.map((n) => n.id));
    store.setFirstPage(data);
    // only new data matters: the page and the language changing must not show the toasts again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, token]);

  useEffect(() => {
    if (error) handleError(error);
  }, [error, handleError]);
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
