"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./settings-form").then((m) => m.SettingsForm);
// `loading` is not optional: without it next/dynamic falls back to the app-wide Suspense boundary,
// which covers the whole page with a loader while the chunk loads.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const SettingsForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type SettingsModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal with the site settings (visibility of the bars and buttons, font family). Texts live in common.json. */
export function SettingsModal({ open, onClose }: SettingsModalPropsT) {
    const { t } = useTranslation("common");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary: whatever suspends inside the modal must never reach the app-wide <Suspense>.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("settings_title")} size="md">
                {({ close }) => <SettingsForm onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
