"use client";
import { useCallback, useState } from "react";
import type { ImageTypes } from "@/shared/types";
import type { ImageSelectorSelectionT } from "../image-selector-types";

/** The images the visitor has ticked so far, and what to do when the choice is confirmed. */
export function useImageSelection(props: ImageSelectorSelectionT) {
    const isMultiple = props.multiple === true;
    const maxImages = props.multiple ? (props.maxImages ?? 1) : 1;

    const [selected, setSelected] = useState<ImageTypes[]>(() => {
        if (props.multiple) return props.images;
        return props.image ? [props.image] : [];
    });

    const toggle = useCallback(
        (item: ImageTypes): void => {
            setSelected((current) => {
                if (current.some((chosen) => chosen.id === item.id)) {
                    return current.filter((chosen) => chosen.id !== item.id);
                }
                if (!isMultiple) return [item];
                return current.length < maxImages ? [...current, item] : current;
            });
        },
        [isMultiple, maxImages],
    );

    const clear = useCallback((): void => setSelected([]), []);

    /** Hands the choice over. Returns false when there is nothing to hand over (single mode, nothing ticked). */
    const confirm = (): boolean => {
        if (props.multiple) {
            props.setImages(selected);
            return true;
        }
        if (!selected[0]) return false;
        props.setImage(selected[0]);
        return true;
    };

    return { selected, isMultiple, maxImages, toggle, clear, confirm };
}
