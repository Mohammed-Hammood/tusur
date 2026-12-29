"use client";
import { useNotifications } from "@/components/notifications/hooks";

/**
 * Keeps the notifications of the logged in user up to date (pushed in real time over a websocket, see useNotifications).
 * It lives in the app layer because shared code must not import a mini-app.
 */
export function NotificationsSync() {
    useNotifications();
    return null;
}
