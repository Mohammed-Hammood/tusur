"use client";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ImageMagnifier } from "@/components/shared/images-magnifier";
import type { ImageTypes } from "@/shared/types";

type Props = {
    image: ImageTypes | null;
    images: ImageTypes[];
    onChange: (image: ImageTypes | null) => void;
};

/**
 * The enlarged image of the picker.
 *
 * - It is drawn in `document.body`: the panel of a blurred modal has a `backdrop-filter`, which would make the
 *   viewer's `fixed` layer relative to (and clipped by) the panel instead of the screen.
 * - `pointer-events-auto`: while a modal is open Radix switches the pointer events of the body off.
 * - Esc closes only the viewer. Radix listens to Esc on the document (capture), so the key is taken earlier,
 *   on the window, otherwise the same key press would close the modal too.
 */
export function ImageViewer({ image, images, onChange }: Props): JSX.Element | null {
    useEffect(() => {
        if (!image) return;
        const onKeyDown = (e: KeyboardEvent): void => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            onChange(null);
        };
        window.addEventListener("keydown", onKeyDown, true);
        return () => window.removeEventListener("keydown", onKeyDown, true);
    }, [image, onChange]);

    if (!image) return null;

    return createPortal(
        <div className="pointer-events-auto">
            <ImageMagnifier activeImage={image} setActiveImage={onChange} queryset={images} />
        </div>,
        document.body,
    );
}
