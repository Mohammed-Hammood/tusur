"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ImageTypes } from "@/shared/types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./add-edit-image-form").then((m) => m.AddEditImageForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const AddEditImageForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type AddEditImageModalPropsT = {
    open: boolean;
    onClose: () => void;
    /** The image to edit. Without it the modal adds a new image. */
    image?: ImageTypes | null;
};

/** Modal that adds an image to the gallery, or edits `image` when it is given. */
export function AddEditImageModal({ open, onClose, image }: AddEditImageModalPropsT): JSX.Element | null {
    const { t } = useTranslation("images");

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
                // a photo found on Unsplash or Pixabay is added to the gallery, not edited
                title={t(image?.external ? "image_save_external_title" : image ? "image_edit_title" : "image_add_title")}
                size="xl"
                expandable
            >
                {({ close }) => <AddEditImageForm image={image ?? undefined} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
