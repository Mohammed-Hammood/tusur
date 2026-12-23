"use client";
import { AppHeading } from "@/components/shared/app-heading";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCheck, Trash2 } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { LoginRequired } from "@/components/shared/login-required";
import { PathBar } from "@/components/shared/path-bar";
import { Button, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui";
import { CollapsibleSideCard, ControlPanelCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import { LoadOlderNotifications, NotificationsList, useLoadOlderNotifications, useNotificationActions } from "@/components/notifications";
import { useNotificationsStore } from "@/components/notifications/store";
import { useRealtimeStore } from "@/shared/realtime";

type FilterT = "all" | "unread" | "read";
const FILTERS: FilterT[] = ["all", "unread", "read"];
const EMPTY_TEXT: Record<FilterT, string> = { all: "no_notifications", unread: "no_unread", read: "no_read" };

/** The notifications of the visitor, newest first and live, with a read / unread filter and "load older". */
export default function NotificationsPage() {
    const { t } = useTranslation("notifications");
    const { isAuthenticated } = useAuth();
    const { notifications, unread_notifications_count, total_count } = useNotificationsStore();
    const live = useRealtimeStore((s) => s.live);
    const { markAllAsRead, removeRead } = useNotificationActions();
    const { loadOlder, hasMore, loading } = useLoadOlderNotifications();
    const [filter, setFilter] = useState<FilterT>("all");

    // the store is already newest first
    const items = useMemo(
        () => notifications.filter((item) => (filter === "all" ? true : filter === "read" ? item.is_read : !item.is_read)),
        [notifications, filter],
    );
    const hasRead = total_count > unread_notifications_count;

    if (!isAuthenticated) return <LoginRequired />;

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="notifications">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        {!live && <p className="mt-2 text-sm text-muted-foreground">{t("connecting")}</p>}
                    </SideCard>

                    <ControlPanelCard>
                        <Button
                            type="button"
                            variant="outline"
                            className="gap-2"
                            onClick={markAllAsRead}
                            disabled={unread_notifications_count === 0}
                        >
                            <CheckCheck className="size-4" aria-hidden /> {t("mark_all_as_read")}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={removeRead}
                            disabled={!hasRead}
                        >
                            <Trash2 className="size-4" aria-hidden /> {t("delete_read")}
                        </Button>
                    </ControlPanelCard>

                    <CollapsibleSideCard title={t("filters")} label={t("filters")}>
                        <p className="flex flex-wrap gap-x-4 text-sm font-medium">
                            <span>{t("total_count", { count: total_count })}</span>
                            <span>{t("unread_count", { count: unread_notifications_count })}</span>
                        </p>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="notifications-filter">{t("show_label")}</Label>
                            <Select value={filter} onValueChange={(value) => setFilter(value as FilterT)}>
                                <SelectTrigger id="notifications-filter" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {FILTERS.map((item) => (
                                        <SelectItem key={item} value={item}>
                                            {t(`filter_${item}`)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CollapsibleSideCard>
                </SideColumn>

                <section className="mx-auto w-full min-w-0 max-w-[900px] overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
                    <NotificationsList items={items} emptyText={t(EMPTY_TEXT[filter])} />
                    <LoadOlderNotifications hasMore={hasMore} loading={loading} onClick={() => void loadOlder()} />
                </section>
            </SideLayout>
        </main>
    );
}
