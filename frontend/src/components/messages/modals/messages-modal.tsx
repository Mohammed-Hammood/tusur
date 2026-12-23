"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ProfilePublicTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./messages-form").then((m) => m.MessagesForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const MessagesForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type MessagesModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** Open the chat with this user (a new chat if there is none yet). Without it the list of chats is shown. */
    interlocutor?: ProfilePublicTypes | null;
};

/** Modal with the chats of the signed in visitor. A chat opens in place of the list. */
export function MessagesModal({ open, onClose, interlocutor }: MessagesModalPropsT): JSX.Element | null {
    const { t } = useTranslation("messages");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("page_title")} size="lg" expandable>
                {({ close }) => <MessagesForm interlocutor={interlocutor ?? undefined} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
