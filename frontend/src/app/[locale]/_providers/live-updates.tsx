"use client";
import { useAuth } from "@/components/shared/hooks";
import { useMessages } from "@/components/messages/hooks";
import { useNotifications } from "@/components/notifications/hooks";
import { useRealtimeConnection } from "@/shared/realtime";

/**
 * Keeps the live apps up to date: opens the one websocket of the logged in user (shared/realtime) and
 * mounts the apps that listen to it. It lives in the app layer because shared code must not import a mini-app.
 */
export function LiveUpdates() {
    const { token } = useAuth();
    useRealtimeConnection(token);
    useMessages();
    useNotifications();
    return null;
}
