"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ImageTypes } from "@/shared/types";
import type { AccountImageKindT } from "./account-image-form";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./account-image-form").then((m) => m.AccountImageForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AccountImageForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AccountImageModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** Which image of the profile is changed: the photo or the cover. */
    kind: AccountImageKindT;
    /** The image in use now. */
    image?: ImageTypes | null;
};

/** Modal where the signed in visitor chooses a new profile photo or cover image. */
export function AccountImageModal({ open, onClose, kind, image }: AccountImageModalPropsT): JSX.Element | null {
    const { t } = useTranslation("users");

    // Start the form download together with the modal shell, not after it.
    useEffect(() => {
        if (open) void loadForm();
    }, [open]);

    if (!open) return null;

    return (
        // Own boundary on purpose: whatever suspends inside the modal must never reach the app-wide
        // <Suspense> of ClientComponents, which would replace the whole page with its loader.
        <Suspense fallback={null}>
            <ModalShell
                open
                onClose={onClose}
                title={t(kind === "image" ? "edit_photo" : "change_cover")}
                size="xl"
                expandable
            >
                {({ close }) => <AccountImageForm kind={kind} image={image} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
