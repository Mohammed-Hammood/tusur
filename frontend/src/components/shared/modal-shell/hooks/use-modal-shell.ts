"use client";
import { useContext } from "react";
import { ModalShellContext } from "../modal-shell-context";
import type { ModalShellContextT } from "../modal-shell-types";

/** The modal a component is inside of: `close()`, the current `theme`, `expanded`. */
export function useModalShell(): ModalShellContextT {
    const context = useContext(ModalShellContext);
    if (!context) throw new Error("useModalShell must be used inside <ModalShell>");
    return context;
}
