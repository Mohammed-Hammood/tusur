"use client"
import { useTranslation } from "react-i18next"
import { ImageTypes } from "@/shared/types";

type Props = {
    images: ImageTypes[]
    onOpen: (image: ImageTypes) => void
}

/**
 * Justified-row gallery: every picture has the same height (200px) and keeps its own proportions,
 * so flags, covers and text images are never cropped. On narrow screens each picture fills the row.
 */
export function ImagesGrid({ images, onOpen }: Props) {
    const { t } = useTranslation("images")

    return (
        <ul className="flex flex-wrap justify-center gap-1.5">
            {images.map(image => (
                <li key={image.id} className="h-[200px] max-[750px]:h-auto max-[750px]:w-full">
                    <button
                        type="button"
                        onClick={() => onOpen(image)}
                        title={image.title || t("open_image")}
                        aria-label={image.title || t("open_image")}
                        className="relative block h-full w-full rounded-sm bg-muted transition-transform duration-300 hover:z-10 hover:scale-105 hover:shadow-lg focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={image.cdn}
                            alt={image.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-auto cursor-zoom-in rounded-sm max-[750px]:h-auto max-[750px]:w-full"
                        />
                    </button>
                </li>
            ))}
        </ul>
    )
}
