"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import { AUTH_NAMESPACE } from "@/components/shared/auth-field";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("../login-form").then((m) => m.LoginForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const LoginForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={260} /> });

export type LoginModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal with the login form. */
export function LoginModal({ open, onClose }: LoginModalPropsT): JSX.Element | null {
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
            <ModalShell open onClose={onClose} title={t("login_title")} size="sm">
                {({ close }) => <LoginForm onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
