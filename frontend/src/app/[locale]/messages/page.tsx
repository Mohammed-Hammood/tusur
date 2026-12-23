"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageSquare } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { LoginRequired } from "@/components/shared/login-required";
import { PathBar } from "@/components/shared/path-bar";
import { ChatElement, ChatsList } from "@/components/messages"
import { PeopleSearch } from "@/components/shared/people-search";
import { cn } from "@/shared/lib";
import { useMessagesStore } from "@/components/messages/store";
import { useRealtimeStore } from "@/shared/realtime";
import type { ProfilePublicTypes } from "@/shared/types";

/**
 * The chats of the visitor. On a wide screen the list and the open chat are side by side,
 * on a narrow one only one of them is shown and the back button of the chat returns to the list.
 */
export default function MessagesPage() {
    const { t } = useTranslation("messages");
    const { isAuthenticated, profile } = useAuth();
    const conversations = useMessagesStore((s) => s.conversations);
    const live = useRealtimeStore((s) => s.live);
    // Only the other user is kept: the conversation and its messages are read from the store (kept live by the websocket).
    const [openWith, setOpenWith] = useState<ProfilePublicTypes | null>(null);

    if (!isAuthenticated || !profile) return <LoginRequired />;

    const conversation = openWith ? conversations.find((c) => c.other_user.id === openWith.id) ?? null : null;

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />
            <div className="grid gap-4 min-[901px]:grid-cols-[minmax(300px,400px)_minmax(0,1fr)]">
                <aside className={cn("h-fit overflow-hidden rounded-lg border bg-card text-card-foreground", openWith && "max-[900px]:hidden")}>
                    <h1 className="flex items-center justify-between gap-2 border-b bg-muted px-3 py-2 font-bold">
                        {t("chats_title")}
                        {!live && <span className="text-xs font-normal text-muted-foreground">{t("connecting")}</span>}
                    </h1>
                    <PeopleSearch onSelect={setOpenWith} className="border-b p-2" />
                    <ChatsList
                        conversations={conversations}
                        profile={profile}
                        activeInterlocutorId={openWith?.id}
                        onSelect={setOpenWith}
                    />
                </aside>

                <section className={cn("overflow-hidden rounded-lg border bg-card text-card-foreground", !openWith && "max-[900px]:hidden")}>
                    {openWith ? (
                        <ChatElement
                            // a new key per chat, so the text of the box is not carried to another chat
                            key={openWith.id}
                            conversation={conversation}
                            profile={profile}
                            interlocutor={openWith}
                            backButton={{
                                onClick: () => setOpenWith(null),
                                className: "min-[901px]:hidden",
                            }}
                        />
                    ) : (
                        <div className="flex h-[75dvh] min-h-[360px] flex-col items-center justify-center gap-3 p-4 text-center text-muted-foreground">
                            <MessageSquare className="size-10" aria-hidden />
                            <p>{t("select_chat")}</p>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
