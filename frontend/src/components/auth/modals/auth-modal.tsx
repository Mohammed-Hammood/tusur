"use client";
import { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import { AUTH_NAMESPACE } from "@/components/shared/auth-field";
import type { AuthFormT } from "../auth-form/auth-form";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("../auth-form/auth-form").then((m) => m.AuthForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AuthForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={320} /> });

export type AuthModalPropsT = {
    open: boolean;
    onClose: () => void;
};

/** Modal with the login form (and a link to the register form), for a visitor who is not signed in. */
export function AuthModal({ open, onClose }: AuthModalPropsT): JSX.Element | null {
    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <AuthModalContent onClose={onClose} />
        </Suspense>
    );
}

/** Mounted only while the modal is open, so it opens on the login form every time. */
function AuthModalContent({ onClose }: Pick<AuthModalPropsT, "onClose">): JSX.Element {
    const { t } = useTranslation(AUTH_NAMESPACE);
    const [form, setForm] = useState<AuthFormT>("login");

    return (
        <ModalShell open onClose={onClose} title={t(`auth_modal_title_${form}`)} size="sm">
            {({ close }) => <AuthForm form={form} onSwitchForm={setForm} onClose={close} />}
        </ModalShell>
    );
}
