"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { Owner, PlayMode, Scores } from "../types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./game-3x-result-form").then((m) => m.Game3XResultForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const Game3XResultForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type Game3XResultModalPropsT = {
    open: boolean;
    onClose: () => void;
    playMode: PlayMode;
    winner: Owner | null;
    scores: Scores;
    /** Starts a new game; called when the visitor chooses "Play again". */
    resetGame: () => void;
};

/** Modal that shows the result of a finished game. */
export function Game3XResultModal({ open, onClose, ...formProps }: Game3XResultModalPropsT): JSX.Element | null {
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
            <ModalShell open onClose={onClose} title={t("game_over")} size="xs">
                {({ close }) => <Game3XResultForm {...formProps} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
