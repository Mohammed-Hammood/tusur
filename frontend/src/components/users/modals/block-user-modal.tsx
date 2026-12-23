"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ProfilePublicTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./block-user-form").then((m) => m.BlockUserForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const BlockUserForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type BlockUserModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The user to block. */
    user: ProfilePublicTypes;
    /** Called once the user is blocked (their page can't be shown any more). */
    onBlocked: () => void;
};

/** Modal that explains what a block does, asks for a confirmation and blocks `user`. */
export function BlockUserModal({ open, onClose, user, onBlocked }: BlockUserModalPropsT): JSX.Element | null {
    const { t } = useTranslation("users");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("block_user")} size="sm">
                {({ close }) => <BlockUserForm user={user} onBlocked={onBlocked} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
