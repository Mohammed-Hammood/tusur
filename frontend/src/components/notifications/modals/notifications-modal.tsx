"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import { useNotificationsStore } from "../store";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./notifications-form").then((m) => m.NotificationsForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const NotificationsForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={120} /> });

export type NotificationsModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal with the notifications of the signed in visitor. The title shows how many of them are unread. */
export function NotificationsModal({ open, onClose }: NotificationsModalPropsT): JSX.Element | null {
    const { t } = useTranslation("notifications");
    const unread = useNotificationsStore((state) => state.unread_notifications_count);

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell
                open
                onClose={onClose}
                title={unread > 0 ? t("title_with_count", { unread }) : t("title")}
                size="md"
                expandable
            >
                {({ close }) => <NotificationsForm onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
