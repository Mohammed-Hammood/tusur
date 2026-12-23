"use client";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ArrowLeft, CheckCheck, Eraser, MessageSquareX, Pencil, Send, Trash2, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button, Popover, PopoverClose, PopoverContent, PopoverTrigger, Textarea } from "@/components/shared/shadcn-ui";
import { DateTimeElement } from "@/components/shared/elements/datetime-element";
import { ProfilePhotoElement } from "@/components/shared/elements/profile-photo-element";
import { Endpoints } from "@/shared/constants";
import { cn } from "@/shared/lib";
import { sendRealtime } from "@/shared/realtime";
import { AppRoutes } from "@/shared/routes";
import {
    clearConversation,
    deleteMessage as deleteMessageRequest,
    editMessage,
    markConversationRead,
    sendMessage,
} from "../actions";
import { fetchMessages, openConversation } from "../queries";
import { useMessagesStore } from "../store";
import type { ProfilePublicTypes, ProfileTypes } from "@/shared/types";
import type { ChatMessageT, ConversationT } from "../types";

type ChatElementPropsT = {
    /** Called when the visitor leaves the chat for a profile (the modal closes itself). */
    onClose?: () => void;
    /** The other user. */
    interlocutor: ProfilePublicTypes;
    profile: ProfileTypes;
    /** The conversation, or null for a new chat (the first message creates it). */
    conversation: ConversationT | null;
    /** Leave it out when the chat is not a screen of its own (the page shows it next to the list). */
    backButton?: {
        onClick: () => void;
        className?: string;
    };
    className?: string;
};

const NO_MESSAGES: ChatMessageT[] = [];
// the popover is inside the modal (z-index 110): it must open above it
const POPOVER_CLASS = "z-200 flex w-auto flex-col gap-1 p-1";
const ICON_BUTTON =
    "rounded p-0.5 hover:bg-black/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
/** While the visitor types, the other user is told at most this often (the server drops anything faster). */
const TYPING_SIGNAL_EVERY_MS = 3000;

/** One conversation: the messages (live through the websocket, see `useMessages`) and the box to write a new one. */
export function ChatElement({ onClose, interlocutor, conversation, backButton, profile, className }: ChatElementPropsT): JSX.Element {
    const { t } = useTranslation("messages");
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const conversationId = conversation?.id ?? null;
    const messages = useMessagesStore((s) => (conversationId === null ? NO_MESSAGES : s.messages[conversationId] ?? NO_MESSAGES));
    const isTyping = useMessagesStore((s) => conversationId !== null && conversationId in s.typing);
    const { setMessages, loadHistory, prependOlder, applyMessage, removeMessage, upsertConversation, markRead } =
        useMessagesStore.getState();
    const [text, setText] = useState<string>("");
    const [editing, setEditing] = useState<ChatMessageT | null>(null);
    /** Sent messages the API has not answered yet (shown greyed out). */
    const [pending, setPending] = useState<{ key: number; body: string }[]>([]);
    /** Set once older messages were loaded (or the chat cleared); before that, the first page tells. */
    const [olderLeft, setOlderLeft] = useState<boolean | null>(null);
    const [loadingOlder, setLoadingOlder] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);
    const logRef = useRef<HTMLDivElement>(null);
    const nextPendingKey = useRef(0);
    const typingSentAt = useRef(0);

    const { data: history, error } = useQuery({
        queryKey: [Endpoints.chatMessages(conversationId ?? 0)],
        queryFn: ({ signal }) => fetchMessages(conversationId ?? 0, token, { signal }),
        enabled: conversationId !== null && !!token,
        retry: false,
        // Loaded fresh each time the chat opens (no cached copy: an old one would hide the newer messages);
        // while it loads, the store (kept live by the websocket) is shown.
        gcTime: 0,
    });

    useEffect(() => {
        if (history && conversationId !== null) loadHistory(conversationId, history.items);
    }, [history, conversationId, loadHistory]);
    const hasOlder = olderLeft ?? history?.hasOlder ?? false;

    useEffect(() => {
        if (error) handleError(error);
    }, [error, handleError]);

    // The visitor sees the messages: they are read (the other user gets "seen" through the websocket).
    const unread = conversation?.unread ?? 0;
    useEffect(() => {
        if (conversationId === null || unread === 0) return;
        markRead(conversationId, profile.id, profile.id);
        markConversationRead(conversationId, token).catch(() => undefined); // best effort: the badge comes back on reload
    }, [conversationId, unread, token, profile.id, markRead]);

    // Down to the newest message when one arrives (not when older ones are added at the top).
    const lastId = messages[messages.length - 1]?.id;
    useEffect(() => {
        endRef.current?.scrollIntoView({ block: "end" });
    }, [lastId, pending.length, isTyping]);

    const loadOlder = async (): Promise<void> => {
        const oldest = messages[0];
        if (conversationId === null || !oldest || loadingOlder) return;
        setLoadingOlder(true);
        const log = logRef.current;
        const fromBottom = log ? log.scrollHeight - log.scrollTop : 0;
        try {
            const page = await fetchMessages(conversationId, token, { before: oldest.id });
            prependOlder(conversationId, page.items);
            setOlderLeft(page.hasOlder);
            // the messages that were on screen stay where they were
            requestAnimationFrame(() => {
                if (log) log.scrollTop = log.scrollHeight - fromBottom;
            });
        } catch (e) {
            handleError(e);
        } finally {
            setLoadingOlder(false);
        }
    };

    const clearChat = async (): Promise<void> => {
        if (conversationId === null || !conversation) return;
        resetInput();
        const before = messages;
        useMessagesStore.getState().clearConversation(conversationId);
        setOlderLeft(false);
        try {
            await clearConversation(conversationId, token);
        } catch (e) {
            setMessages(conversationId, before);
            upsertConversation(conversation);
            handleError(e);
        }
    };

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>): void => {
        setText(e.target.value);
        // "typing…" for the other user (not while editing an old message)
        const now = Date.now();
        if (conversationId !== null && !editing && e.target.value && now - typingSentAt.current > TYPING_SIGNAL_EVERY_MS) {
            if (sendRealtime({ type: "chat.typing", conversation_id: conversationId })) typingSentAt.current = now;
        }
    };

    const resetInput = (): void => {
        setText("");
        setEditing(null);
    };

    const send = async (body: string): Promise<void> => {
        const key = nextPendingKey.current++;
        setPending((list) => [...list, { key, body }]);
        try {
            let id = conversationId;
            if (id === null) {
                // the first message of a new chat: the conversation is created first
                const created = await openConversation(interlocutor.id, token);
                upsertConversation(created);
                id = created.id;
            }
            applyMessage(await sendMessage(id, body, token), profile.id);
        } catch (e) {
            setText((current) => current || body);
            handleError(e);
        } finally {
            setPending((list) => list.filter((item) => item.key !== key));
        }
    };

    const saveEdit = async (message: ChatMessageT, body: string): Promise<void> => {
        // shown at once; the previous text comes back when the API refuses
        applyMessage({ ...message, body, edited_at: new Date().toISOString() }, profile.id);
        try {
            applyMessage(await editMessage(message.id, body, token), profile.id);
        } catch (e) {
            applyMessage(message, profile.id);
            handleError(e);
        }
    };

    const submit = (): void => {
        const body = text.trim();
        if (!body) return;
        if (editing) {
            if (body !== editing.body) void saveEdit(editing, body);
        } else {
            void send(body);
        }
        resetInput();
    };

    const deleteMessage = async (message: ChatMessageT, forEveryone: boolean): Promise<void> => {
        if (editing?.id === message.id) resetInput();
        const before = messages;
        removeMessage(message.conversation_id, message.id);
        try {
            await deleteMessageRequest(message.id, forEveryone, token);
        } catch (e) {
            setMessages(message.conversation_id, before);
            handleError(e);
        }
    };

    const startEditing = (message: ChatMessageT): void => {
        setEditing(message);
        setText(message.body);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        submit();
    };

    // Enter sends, Shift+Enter adds a new line
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
        }
    };

    const deleteButton = (item: ChatMessageT, isOwn: boolean) => (
        <Popover>
            <PopoverTrigger asChild>
                <button type="button" title={t("delete_message")} aria-label={t("delete_message")} className={ICON_BUTTON}>
                    <Trash2 className="size-3.5" aria-hidden />
                </button>
            </PopoverTrigger>
            <PopoverContent className={POPOVER_CLASS}>
                {[false, ...(isOwn ? [true] : [])].map((forEveryone) => (
                    <PopoverClose asChild key={String(forEveryone)}>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="justify-start hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => void deleteMessage(item, forEveryone)}
                        >
                            {t(forEveryone ? "delete_for_everyone" : "delete_only_for_me")}
                        </Button>
                    </PopoverClose>
                ))}
            </PopoverContent>
        </Popover>
    );

    return (
        <section className={cn("flex h-[75dvh] min-h-[360px] flex-col text-card-foreground", className)}>
            <header className={cn("flex items-center gap-1 border-b bg-muted pe-2 text-foreground", !backButton && "ps-2")}>
                {backButton && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={backButton.onClick}
                        title={t("back")}
                        aria-label={t("back")}
                        className={backButton.className}
                    >
                        <ArrowLeft className="size-5 rtl:rotate-180" aria-hidden />
                    </Button>
                )}
                <Link
                    href={AppRoutes.profile({ domain: interlocutor.domain })}
                    onClick={onClose}
                    className="flex min-w-0 flex-1 items-center gap-2 py-1.5 hover:underline"
                >
                    <ProfilePhotoElement profile={interlocutor} height="30px" width="30px" />
                    <span className="flex min-w-0 flex-col">
                        <span className="truncate">
                            {interlocutor.first_name} {interlocutor.last_name}
                        </span>
                        {isTyping && <span className="text-xs font-normal text-muted-foreground">{t("typing")}</span>}
                    </span>
                </Link>
                {conversationId !== null && messages.length > 0 && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" title={t("clear_chat")} aria-label={t("clear_chat")}>
                                <MessageSquareX className="size-4" aria-hidden />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className={cn(POPOVER_CLASS, "max-w-64")}>
                            <p className="p-1 text-sm">{t("clear_chat_confirm")}</p>
                            <PopoverClose asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="justify-start hover:bg-destructive hover:text-destructive-foreground"
                                    onClick={() => void clearChat()}
                                >
                                    {t("clear_chat")}
                                </Button>
                            </PopoverClose>
                        </PopoverContent>
                    </Popover>
                )}
            </header>

            <div ref={logRef} role="log" aria-live="polite" className="flex flex-1 flex-col gap-2 overflow-y-auto bg-black/5 p-2">
                {hasOlder && (
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="self-center"
                        disabled={loadingOlder}
                        onClick={() => void loadOlder()}
                    >
                        {t(loadingOlder ? "loading" : "load_older")}
                    </Button>
                )}
                {messages.map((item) => {
                    const isOwn = item.sender_id === profile.id;
                    const isSeen = !!item.read_at;
                    return (
                        <article
                            key={item.id}
                            className={cn(
                                "flex max-w-[85%] flex-col gap-1 rounded-lg p-2",
                                isOwn ? "self-end bg-card text-card-foreground" : "self-start bg-muted text-foreground"
                            )}
                        >
                            <p dir="auto" className="whitespace-pre-line wrap-break-word">
                                {item.body}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <DateTimeElement datetimeString={item.created_at} />
                                {isOwn && (
                                    <>
                                        <CheckCheck
                                            className={cn("size-3.5", isSeen ? "text-blue-600" : "text-neutral-400")}
                                            aria-label={t(isSeen ? "seen" : "sent")}
                                        />
                                        {conversation?.can_write !== false && (
                                            <button
                                                type="button"
                                                onClick={() => startEditing(item)}
                                                title={t("edit_message")}
                                                aria-label={t("edit_message")}
                                                className={ICON_BUTTON}
                                            >
                                                <Pencil className="size-3.5" aria-hidden />
                                            </button>
                                        )}
                                    </>
                                )}
                                {deleteButton(item, isOwn)}
                                {item.edited_at && <span className="text-muted-foreground">{t("edited")}</span>}
                            </div>
                        </article>
                    );
                })}
                {pending.map((item) => (
                    <article key={item.key} aria-busy className="flex max-w-[85%] self-end rounded-lg bg-card p-2 opacity-60">
                        <p dir="auto" className="whitespace-pre-line wrap-break-word">
                            {item.body}
                        </p>
                    </article>
                ))}
                {isTyping && (
                    <p className="self-start rounded-lg bg-muted px-2 py-1 text-xs text-muted-foreground" aria-live="polite">
                        {t("typing")}
                    </p>
                )}
                <div ref={endRef} />
            </div>

            {conversation?.can_write === false ? (
                <p role="status" className="border-t bg-muted p-3 text-sm text-muted-foreground">{t("cannot_write")}</p>
            ) : (
                <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t bg-muted p-2 text-foreground">
                    <Textarea
                        value={text}
                        rows={1}
                        maxLength={2000}
                        placeholder={t("message_placeholder")}
                        aria-label={t("message_placeholder")}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        className="max-h-32 min-h-10 flex-1 resize-none bg-card text-card-foreground"
                    />
                    <Button type="submit" size="icon" disabled={text.trim().length === 0} title={t("send")} aria-label={t("send")}>
                        <Send className="size-4 rtl:-scale-x-100" aria-hidden />
                    </Button>
                    {editing ? (
                        <Button type="button" variant="secondary" size="icon" onClick={resetInput} title={t("cancel")} aria-label={t("cancel")}>
                            <X className="size-4" aria-hidden />
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            disabled={text.length === 0}
                            onClick={() => setText("")}
                            title={t("clear")}
                            aria-label={t("clear")}
                        >
                            <Eraser className="size-4" aria-hidden />
                        </Button>
                    )}
                </form>
            )}
        </section>
    );
}
