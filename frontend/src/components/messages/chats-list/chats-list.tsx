"use client";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/shared/shadcn-ui";
import { ProfilePhotoElement } from "@/components/shared/elements/profile-photo-element";
import { cn } from "@/shared/lib";
import { timeAgo } from "@/shared/lib/datetime";
import { useMessagesStore } from "../store";
import type { ProfilePublicTypes, ProfileTypes } from "@/shared/types";
import type { ConversationT } from "../types";

type ChatsListPropsT = {
    conversations: ConversationT[];
    profile: ProfileTypes;
    /** The user of the open chat, it is highlighted in the list. */
    activeInterlocutorId?: number | null;
    onSelect: (interlocutor: ProfilePublicTypes) => void;
};

/** The chats of the visitor, one button per chat (the last message and the unread count). */
export function ChatsList({ conversations, profile, activeInterlocutorId = null, onSelect }: ChatsListPropsT): JSX.Element {
    const { t, i18n } = useTranslation("messages");
    const typing = useMessagesStore((s) => s.typing);
    // a chat cleared for me leaves the list (it comes back with the next message), unless it is the open one
    const shown = conversations.filter((c) => c.last_message || c.other_user.id === activeInterlocutorId);

    if (shown.length === 0) {
        return (
            <div className="flex min-h-[155px] items-center justify-center p-2 text-center text-muted-foreground">
                {t("no_messages")}
            </div>
        );
    }

    return (
        <ul className="flex min-h-[155px] flex-col gap-0.5 p-1">
            {shown.map((conversation) => {
                const { other_user: other, last_message: last, unread } = conversation;
                const isActive = other.id === activeInterlocutorId;
                return (
                    <li key={conversation.id}>
                        <button
                            type="button"
                            onClick={() => onSelect(other)}
                            aria-current={isActive ? "true" : undefined}
                            className={cn(
                                "flex w-full items-center gap-3 rounded-md p-2 text-start transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                isActive && "bg-muted"
                            )}
                        >
                            <ProfilePhotoElement profile={other} />
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="flex items-baseline justify-between gap-2">
                                    <span className="truncate font-medium">
                                        {other.first_name} {other.last_name}
                                    </span>
                                    {last && <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(last.created_at, i18n.language)}</span>}
                                </span>
                                {conversation.id in typing ? (
                                    <span className="truncate text-sm italic text-muted-foreground">{t("typing")}</span>
                                ) : (
                                    last && (
                                        <span dir="auto" className={cn("truncate text-sm text-muted-foreground", unread > 0 && "font-medium text-foreground")}>
                                            {last.sender_id === profile.id && `${t("you")}: `}
                                            {last.body}
                                        </span>
                                    )
                                )}
                            </span>
                            {unread > 0 && (
                                <Badge variant="destructive" title={t("new_messages")} className="min-w-5 justify-center rounded-full px-1.5">
                                    {unread}
                                </Badge>
                            )}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
