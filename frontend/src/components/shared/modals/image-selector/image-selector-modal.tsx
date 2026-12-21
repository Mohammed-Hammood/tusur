"use client";
import { Suspense, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { Loader } from "@/components/shared/loaders/loader-ui";
import type { ModalTheme } from "@/components/shared/modal-shell/modal-shell-types";
import type { ImageSelectorSelectionT } from "./image-selector-types";

// Both chunks are downloaded only when the modal is opened (the page itself loads neither).
const loadForm = () => import("./image-selector-form").then((m) => m.ImageSelectorForm);
// `loading` is not optional: without it next/dynamic has no Suspense boundary of its own, so while the chunk loads
// the nearest boundary above is used - the app-wide one in ClientComponents, which covers the whole page with a loader.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
});
const ImageSelectorForm = dynamic(loadForm, { loading: () => <Loader size={100} minHeight={200} /> });

export type ImageSelectorModalPropsT = ImageSelectorSelectionT & {
    open: boolean;
    onClose: () => void;
    /** The theme the picker opens with, usually the theme of the modal that opens it. */
    theme?: ModalTheme;
};

/**
 * Modal where the visitor searches the images and chooses one (`image`, `setImage`) or several
 * (`multiple`, `images`, `setImages`, `maxImages`). Texts live in image-selector.json.
 * Opened from a form that is itself in a modal; it then stacks above it.
 */
export function ImageSelectorModal(props: ImageSelectorModalPropsT): JSX.Element | null {
    const { open, onClose, theme, ...selection } = props;
    const { t } = useTranslation("image-selector");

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
                title={t(props.multiple ? "image_selector_title_multiple" : "image_selector_title")}
                size="xl"
                theme={theme}
                expandable
            >
                {({ close }) => <ImageSelectorForm {...selection} onClose={close} />}
            </ModalShell>
        </Suspense>
    );
}
