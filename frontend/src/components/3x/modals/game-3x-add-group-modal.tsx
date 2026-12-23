"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./game-3x-add-group-form").then((m) => m.Game3XAddGroupForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const Game3XAddGroupForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type Game3XAddGroupModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal to create a new group or join one. */
export function Game3XAddGroupModal({ open, onClose }: Game3XAddGroupModalPropsT): JSX.Element | null {
    const { t } = useTranslation("3x");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("create_or_join_group")} size="xs">
                {({ close }) => <Game3XAddGroupForm onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
