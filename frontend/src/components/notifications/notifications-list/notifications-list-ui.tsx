"use client";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Bell, Check, CheckCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/shared/shadcn-ui";
import { DateTimeElement } from "@/components/shared/elements/datetime-element";
import { ProfilePhotoElement } from "@/components/shared/elements/profile-photo-element";
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import { useNotificationActions } from "../hooks/useNotificationActions";
import { getNotificationPath, getVerbKey } from "../lib";
import type { NotificationTypes } from "../types";

type Props = {
    items: NotificationTypes[];
    /** Called when the visitor follows a link (the modal closes itself). */
    onNavigate?: () => void;
    /** Shown when `items` is empty. */
    emptyText: string;
    className?: string;
};

/** List of notifications: open one (it becomes read), mark it as read or delete it. Used by the modal and the page. */
export function NotificationsList({ items, onNavigate, emptyText, className }: Props) {
    const { t } = useTranslation("notifications");
    const { markAsRead, removeNotification } = useNotificationActions();

    if (items.length === 0) {
        return <div className="flex min-h-[55px] items-center justify-center p-2.5 text-muted-foreground">{emptyText}</div>;
    }

    return (
        <ul className={cn("flex w-full flex-col", className)}>
            {items.map((item) => {
                const { actor } = item;
                const open = () => {
                    markAsRead(item);
                    onNavigate?.();
                };
                return (
                    <li
                        key={item.id}
                        className={cn(
                            "flex items-start gap-2.5 border-b p-2 last:border-b-0 hover:bg-muted",
                            !item.is_read && "bg-primary/5",
                        )}
                    >
                        {actor ? (
                            <Link href={AppRoutes.profile({ domain: actor.domain })} onClick={onNavigate} className="shrink-0">
                                <ProfilePhotoElement profile={actor} />
                            </Link>
                        ) : (
                            <Bell className="size-10 shrink-0 p-2 text-muted-foreground" aria-hidden />
                        )}
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <Link
                                href={getNotificationPath(item)}
                                onClick={open}
                                className={cn("flex flex-wrap gap-x-1.5 hover:underline", !item.is_read && "font-medium")}
                            >
                                {actor && (
                                    <span>
                                        {actor.first_name} {actor.last_name}
                                    </span>
                                )}
                                {/* unknown verbs fall back to the text of the server */}
                                <span>{t(getVerbKey(item.verb), { defaultValue: item.message })}</span>
                            </Link>
                            {item.data.excerpt && (
                                <p dir="auto" className="truncate text-sm text-muted-foreground">
                                    {item.data.excerpt}
                                </p>
                            )}
                            <div className="flex items-center justify-between gap-2">
                                <DateTimeElement datetimeString={item.created_at} fontSize="12px" />
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8"
                                        disabled={item.is_read}
                                        onClick={() => markAsRead(item)}
                                        title={t(item.is_read ? "read" : "mark_as_read")}
                                        aria-label={t(item.is_read ? "read" : "mark_as_read")}
                                    >
                                        {item.is_read ? (
                                            <CheckCheck className="size-4 text-green-600" aria-hidden />
                                        ) : (
                                            <Check className="size-4" aria-hidden />
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-8"
                                        onClick={() => removeNotification(item)}
                                        title={t("delete")}
                                        aria-label={t("delete")}
                                    >
                                        <Trash2 className="size-4" aria-hidden />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

/** "Load older notifications" under a list (nothing when everything is loaded). */
export function LoadOlderNotifications({ hasMore, loading, onClick }: { hasMore: boolean; loading: boolean; onClick: () => void }) {
    const { t } = useTranslation("notifications");
    if (!hasMore) return null;
    return (
        <Button type="button" variant="ghost" className="w-full rounded-none border-t" disabled={loading} onClick={onClick}>
            {t(loading ? "loading" : "load_older")}
        </Button>
    );
}
