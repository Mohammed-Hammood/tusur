"use client";
import type { ReactNode } from "react";
import { useNotificationsStore } from "../store";

/**
 * The number of unread notifications, given to `children` (the sidebar draws its badge with it). Shared code
 * must not import a mini-app, so the layout passes this component to the sidebar.
 */
export function UnreadNotificationsCount({ children }: { children: (count: number) => ReactNode }) {
    const count = useNotificationsStore((s) => s.unread_notifications_count);
    return <>{children(count)}</>;
}
