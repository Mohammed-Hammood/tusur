"use client";
import { useContext, useEffect } from "react";
import { ModalShellContext } from "../modal-shell-context";

/**
 * Shows the loader of the modal while `busy` is true: the content is blocked and the modal cannot be closed.
 * Does nothing when the component is rendered outside a ModalShell.
 */
export function useModalBusy(busy: boolean): void {
    const setBusy = useContext(ModalShellContext)?.setBusy;

    useEffect(() => {
        if (!setBusy) return;
        setBusy(busy);
        return () => setBusy(false);
    }, [busy, setBusy]);
}
