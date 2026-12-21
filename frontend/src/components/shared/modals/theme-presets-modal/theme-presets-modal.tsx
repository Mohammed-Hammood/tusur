"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./theme-presets-form").then((m) => m.ThemePresetsForm);
// `loading` is not optional: without it next/dynamic falls back to the app-wide Suspense boundary.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const ThemePresetsForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type ThemePresetsModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** Opens the advanced (custom) colors modal instead of this one. */
    onOpenAdvanced?: () => void;
};

/** Ready color themes of the site (the simple way); the advanced way is the colors modal. Texts live in common.json. */
export function ThemePresetsModal({ open, onClose, onOpenAdvanced }: ThemePresetsModalPropsT) {
    const { t } = useTranslation("common");

    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("themes_title")} size="xl" expandable>
                {({ close }) => <ThemePresetsForm onClose={close} onOpenAdvanced={onOpenAdvanced} />}
            </ModalShell>
        </Suspense>
    );
}
