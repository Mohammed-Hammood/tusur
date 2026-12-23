"use client";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { cn } from "@/shared/lib";
import type { ImageTypes } from "@/shared/types";

export const IMAGE_GRID_CLASS = "grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2";

type Props = {
    images: ImageTypes[];
    selectedIds: number[];
    onToggle: (image: ImageTypes) => void;
    /** Double click: enlarge the image. */
    onEnlarge: (image: ImageTypes) => void;
};

export function ImageGrid({ images, selectedIds, onToggle, onEnlarge }: Props): JSX.Element {
    const { t } = useTranslation("image-selector");

    return (
        <ul className={IMAGE_GRID_CLASS}>
            {images.map((image) => {
                const isSelected = selectedIds.includes(image.id);
                return (
                    <li key={image.id}>
                        <button
                            type="button"
                            aria-pressed={isSelected}
                            aria-label={`${t("image_selector_select")}: ${image.title}`}
                            title={t("image_selector_enlarge_hint")}
                            onClick={() => onToggle(image)}
                            onDoubleClick={() => onEnlarge(image)}
                            // `ring-primary` follows the theme of the modal (the dark panel switches the tokens).
                            className={cn(
                                "relative block aspect-video w-full select-none overflow-hidden rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                isSelected && "ring-2 ring-primary",
                            )}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                alt=""
                                src={image.cdn}
                                loading="lazy"
                                draggable={false}
                                className={cn("size-full object-cover transition-opacity", !isSelected && "opacity-90 hover:opacity-100")}
                            />
                            {isSelected && (
                                <span className="absolute inset-e-1 top-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <Check className="size-3" aria-hidden />
                                </span>
                            )}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
