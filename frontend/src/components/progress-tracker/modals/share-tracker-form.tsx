"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { RiDeleteBinLine, RiExternalLinkLine, RiFileCopyLine } from "react-icons/ri";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui";
import type { TrackerTypes } from "@/shared/types";
import { createShareLink, deleteShareLink, fetchShareLinks, shareLinkUrl, type ShareLinkT } from "../actions";

type ExpiryT = "1d" | "7d" | "30d" | "never" | "custom";
const EXPIRY_DAYS: Partial<Record<ExpiryT, number>> = { "1d": 1, "7d": 7, "30d": 30 };
const EXPIRY_LABELS: Record<ExpiryT, string> = {
    "1d": "share_expiry_1_day",
    "7d": "share_expiry_7_days",
    "30d": "share_expiry_30_days",
    never: "share_expiry_never",
    custom: "share_expiry_custom",
};
const DAY_MS = 24 * 60 * 60 * 1000;

/** `<input type="datetime-local">` value of a date (local time, minutes). */
const toLocalInput = (date: Date): string => {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 16);
};

export type ShareTrackerFormPropsT = {
    tracker: TrackerTypes;
};

/**
 * The share links of a tracker: a form to create one (who it is for, when it expires) and the list of links,
 * each with its state, how many times it was opened, and copy / open / delete. Texts live in progress-tracker.json.
 */
export function ShareTrackerForm({ tracker }: ShareTrackerFormPropsT): JSX.Element {
    const { t, i18n } = useTranslation("progress-tracker");
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const queryClient = useQueryClient();
    const queryKey = ["progress-tracker", "share-links", tracker.id];

    const [name, setName] = useState<string>("");
    const [expiry, setExpiry] = useState<ExpiryT>("7d");
    const [customDate, setCustomDate] = useState<string>(() => toLocalInput(new Date(Date.now() + 7 * DAY_MS)));
    // The link whose delete button was clicked once (a second click deletes it).
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

    const { data: links = [], isPending } = useQuery({
        queryKey,
        queryFn: () => fetchShareLinks(tracker.id, token),
        enabled: !!token,
    });
    const refresh = () => queryClient.invalidateQueries({ queryKey });

    const expiresAt = (): string | null | undefined => {
        if (expiry === "never") return null;
        if (expiry === "custom") {
            const date = new Date(customDate);
            return Number.isNaN(date.getTime()) || date.getTime() <= Date.now() ? undefined : date.toISOString();
        }
        return new Date(Date.now() + (EXPIRY_DAYS[expiry] ?? 0) * DAY_MS).toISOString();
    };

    const { mutate: create, isPending: creating } = useMutation({
        mutationKey: ["progress-tracker", "share-link", "create"],
        mutationFn: (link: { name: string; expires_at: string | null }) => createShareLink(tracker.id, link, token),
        retry: 0,
        onSuccess: (link) => {
            setName("");
            void refresh();
            void copy(link);
        },
        onError: handleError,
    });

    const { mutate: remove } = useMutation({
        mutationKey: ["progress-tracker", "share-link", "delete"],
        mutationFn: (linkId: number) => deleteShareLink(tracker.id, linkId, token),
        retry: 0,
        onSuccess: () => {
            setConfirmDelete(null);
            void refresh();
        },
        onError: handleError,
    });

    const notify = (message: string, ok = true) =>
        (ok ? toast.success : toast.error)(message, { position: "top-center", rtl: i18n.dir() === "rtl", autoClose: 2000 });

    const copy = async (link: ShareLinkT): Promise<void> => {
        try {
            await navigator.clipboard.writeText(shareLinkUrl(link.token));
            notify(t("share_link_copied"));
        } catch {
            notify(t("share_link_copy_failed"), false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (creating) return;
        const expires_at = expiresAt();
        if (expires_at === undefined) {
            notify(t("share_expiry_in_past"), false);
            return;
        }
        create({ name: name.trim(), expires_at });
    };

    const formatDate = (date: string): string =>
        new Date(date).toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" });

    return (
        <div className="flex flex-col gap-5 p-2">
            <p className="text-sm text-muted-foreground">{t("share_tracker_explanation")}</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg border border-solid border-border p-3">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="share-link-name">{t("share_link_name")}</Label>
                    <Input
                        id="share-link-name"
                        value={name}
                        maxLength={100}
                        placeholder={t("share_link_name_placeholder")}
                        onChange={(e) => setName(e.target.value)}
                        dir="auto"
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("share_expiry")}</Label>
                    <Select value={expiry} onValueChange={(value) => setExpiry(value as ExpiryT)}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {(Object.keys(EXPIRY_LABELS) as ExpiryT[]).map((key) => (
                                <SelectItem key={key} value={key}>{t(EXPIRY_LABELS[key])}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {expiry === "custom" && (
                        <Input
                            type="datetime-local"
                            aria-label={t("share_expiry_custom")}
                            value={customDate}
                            min={toLocalInput(new Date())}
                            onChange={(e) => setCustomDate(e.target.value)}
                        />
                    )}
                </div>
                <Button type="submit" disabled={creating} className="self-start">
                    {t("share_link_create")}
                </Button>
            </form>

            <section className="flex flex-col gap-2" aria-label={t("share_links")}>
                <h3 className="text-sm font-medium">{t("share_links")}: {links.length}</h3>
                {!isPending && links.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t("share_links_empty")}</p>
                )}
                <ul className="flex flex-col gap-2">
                    {links.map((link) => (
                        <li key={link.id} className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="break-words font-medium" dir="auto">{link.name || t("share_link_untitled")}</span>
                                <span className={link.is_expired ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                                    {link.is_expired
                                        ? t("share_link_expired_on", { date: formatDate(link.expires_at as string) })
                                        : link.expires_at
                                            ? t("share_link_expires_on", { date: formatDate(link.expires_at) })
                                            : t("share_expiry_never")}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {t("share_link_views", { count: link.views })}
                                    {link.last_viewed_at && <> · {t("share_link_last_viewed", { date: formatDate(link.last_viewed_at) })}</>}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" size="icon" disabled={link.is_expired} onClick={() => void copy(link)} title={t("share_link_copy")} aria-label={t("share_link_copy")}>
                                    <RiFileCopyLine aria-hidden className="size-5" />
                                </Button>
                                <Button type="button" variant="outline" size="icon" disabled={link.is_expired} asChild={!link.is_expired} title={t("share_link_open")} aria-label={t("share_link_open")}>
                                    {link.is_expired
                                        ? <RiExternalLinkLine aria-hidden className="size-5" />
                                        : <a href={shareLinkUrl(link.token)} target="_blank" rel="noopener noreferrer"><RiExternalLinkLine aria-hidden className="size-5" /></a>}
                                </Button>
                                <Button
                                    type="button"
                                    variant={confirmDelete === link.id ? "destructive" : "outline"}
                                    className={confirmDelete === link.id ? "" : "text-destructive hover:text-destructive"}
                                    size={confirmDelete === link.id ? "default" : "icon"}
                                    onClick={() => (confirmDelete === link.id ? remove(link.id) : setConfirmDelete(link.id))}
                                    onBlur={() => setConfirmDelete((id) => (id === link.id ? null : id))}
                                    title={t("share_link_delete")}
                                    aria-label={t("share_link_delete")}
                                >
                                    {confirmDelete === link.id ? t("share_link_delete_confirm") : <RiDeleteBinLine aria-hidden className="size-5" />}
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
