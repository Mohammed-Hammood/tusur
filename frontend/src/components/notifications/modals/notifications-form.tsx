"use client";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { CheckCheck, ExternalLink } from "lucide-react";
import { Button } from "@/components/shared/shadcn-ui";
import { AppRoutes } from "@/shared/routes";
import { useLoadOlderNotifications } from "../hooks/useNotifications";
import { useNotificationActions } from "../hooks/useNotificationActions";
import { LoadOlderNotifications, NotificationsList } from "../notifications-list";
import { useNotificationsStore } from "../store";

export type NotificationsFormPropsT = {
    onClose: () => void;
};

/** The notifications of the visitor (newest first, live), with a link to the notifications page. */
export function NotificationsForm({ onClose }: NotificationsFormPropsT) {
    const { t } = useTranslation("notifications");
    const notifications = useNotificationsStore((state) => state.notifications);
    const unread = useNotificationsStore((state) => state.unread_notifications_count);
    const { markAllAsRead } = useNotificationActions();
    const { loadOlder, hasMore, loading } = useLoadOlderNotifications();

    return (
        <div className="flex flex-col">
            {unread > 0 && (
                <div className="flex justify-end border-b p-1">
                    <Button type="button" variant="ghost" size="sm" className="gap-2" onClick={markAllAsRead}>
                        <CheckCheck className="size-4" aria-hidden /> {t("mark_all_as_read")}
                    </Button>
                </div>
            )}
            <NotificationsList items={notifications} onNavigate={onClose} emptyText={t("no_notifications")} className="min-h-[55px]" />
            <LoadOlderNotifications hasMore={hasMore} loading={loading} onClick={() => void loadOlder()} />
            <Link
                href={AppRoutes.notifications}
                onClick={onClose}
                className="flex items-center justify-center gap-2 border-t bg-muted p-2 text-sm font-medium hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
                <ExternalLink className="size-4 rtl:-scale-x-100" aria-hidden />
                {t("open_notifications_page")}
            </Link>
        </div>
    );
}
