"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import { AUTH_NAMESPACE } from "@/components/shared/auth-field";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("../logout-form").then((m) => m.LogoutForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const LogoutForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={120} /> });

export type LogoutModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal that asks the visitor to confirm the logout. */
export function LogoutModal({ open, onClose }: LogoutModalPropsT): JSX.Element | null {
    const { t } = useTranslation(AUTH_NAMESPACE);

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("logout")} size="xs">
                {({ close }) => <LogoutForm onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
