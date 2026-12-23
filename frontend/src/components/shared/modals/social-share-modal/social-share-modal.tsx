"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders";
import type { ShareLinkTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./social-share-form").then((m) => m.SocialShareForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const SocialShareForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type SocialShareModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** What is shared. The modal stays closed while it is empty. */
    item: ShareLinkTypes | null;
};

/** Modal with the link of `item`, the copy button and the social networks to share it on. Texts live in common.json. */
export function SocialShareModal({ open, onClose, item }: SocialShareModalPropsT): JSX.Element | null {
    const { t } = useTranslation(["common", "apps"]);
    const isOpen = open && !!item;

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (isOpen) void loadForm();
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("share_title")} size="sm">
                <SocialShareForm item={item} />
            </ModalShell>
        </Suspense>
    );
}
