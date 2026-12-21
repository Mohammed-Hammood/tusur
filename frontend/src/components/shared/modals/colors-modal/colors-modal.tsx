"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./colors-form").then((m) => m.ColorsForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const ColorsForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type ColorsModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** Opens the ready themes modal instead of this one. */
    onOpenThemes?: () => void;
};

/** Modal where the visitor chooses the colors of the header, body, sidebar, footer, progress bar and cards. Texts live in common.json. */
export function ColorsModal({ open, onClose, onOpenThemes }: ColorsModalPropsT): JSX.Element | null {
    const { t } = useTranslation("common");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("colors_title")} size="lg" expandable>
                {({ close }) => <ColorsForm onClose={close} onOpenThemes={onOpenThemes} />}
            </ModalShell>
        </Suspense>
    );
}
