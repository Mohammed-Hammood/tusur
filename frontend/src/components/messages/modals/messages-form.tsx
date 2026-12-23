"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { ChatElement } from "../chat";
import { ChatsList } from "../chats-list";
import { PeopleSearch } from "@/components/shared/people-search";
import { findPersonByHandle } from "../queries";
import { AppRoutes } from "@/shared/routes";
import { useMessagesStore } from "../store";
import type { ProfilePublicTypes } from "@/shared/types";

export type MessagesFormPropsT = {
    onClose: () => void;
    /** Open the chat with this user (a new chat if there is none yet). */
    interlocutor?: ProfilePublicTypes;
};

/** The list of the chats of the visitor. A chat opens in place of the list. */
export function MessagesForm({ onClose, interlocutor }: MessagesFormPropsT): JSX.Element {
    const { t } = useTranslation("messages");
    const { profile, token } = useAuth();
    const conversations = useMessagesStore((s) => s.conversations);
    const [openWith, setOpenWith] = useState<ProfilePublicTypes | null>(null);
    const [notFound, setNotFound] = useState(false);

    // The profile pages still come from the old API: the user is found again in the chat API by the handle.
    useEffect(() => {
        if (!interlocutor) return;
        let cancelled = false;
        void findPersonByHandle(interlocutor.domain, token).then((person) => {
            if (cancelled) return;
            if (person && person.id !== profile?.id) setOpenWith(person);
            else setNotFound(true);
        });
        return () => {
            cancelled = true;
        };
    }, [interlocutor, token, profile?.id]);

    if (!profile) return <></>;

    if (openWith) {
        return (
            <ChatElement
                key={openWith.id}
                conversation={conversations.find((c) => c.other_user.id === openWith.id) ?? null}
                profile={profile}
                interlocutor={openWith}
                onClose={onClose}
                backButton={{ onClick: () => setOpenWith(null) }}
            />
        );
    }

    return (
        <div className="flex flex-col text-card-foreground">
            {notFound && <p className="border-b bg-muted p-2 text-center text-sm">{t("user_not_found")}</p>}
            <PeopleSearch onSelect={setOpenWith} className="border-b p-2" />
            <ChatsList conversations={conversations} profile={profile} onSelect={setOpenWith} />
            <Link
                href={AppRoutes.messages}
                onClick={onClose}
                className="flex items-center justify-center gap-2 border-t bg-muted p-2 text-sm font-medium hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
                <ExternalLink className="size-4 rtl:-scale-x-100" aria-hidden />
                {t("open_messages_page")}
            </Link>
        </div>
    );
}
