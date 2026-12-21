"use client";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * The loader of the modal: a spinner centered over the visible part of the modal (not over the whole
 * scrollable content), on a softly blurred veil that also blocks clicks.
 */
export function ModalShellBusy(): JSX.Element {
    const { t } = useTranslation("common");

    return (
        <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex animate-modal-fade-in items-center justify-center bg-background/50 backdrop-blur-[2px]"
        >
            <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
            <span className="sr-only">{t("modal_loading")}</span>
        </div>
    );
}
