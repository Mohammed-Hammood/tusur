"use client";
import { useId, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import {
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiCameraLine,
    RiDeleteBinLine,
    RiEditLine,
} from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui/button";
import { Label } from "@/components/shared/shadcn-ui/label";
import { cn } from "@/shared/lib/cn";
import type { ImageTypes } from "@/shared/types";

// The viewer is big (zoom, rotate, drag...) and is needed only after a click on the picture,
// so it is downloaded at that moment and not with every form that has an image field.
const ImageMagnifier = dynamic(
    () => import("@/components/shared/images-magnifier").then((module) => module.ImageMagnifier),
    { ssr: false }
);

type ImageInputPropsT = {
    /** One image (a tracker, a profile...). Wins over `images`. */
    image?: ImageTypes | null;
    /** Several images (a post...). */
    images?: ImageTypes[] | null;
    setImage?: (image: ImageTypes | null) => void;
    setImages?: (images: ImageTypes[]) => void;
    /** Opens the image picker. */
    setImageSelectorModal: (value: boolean) => void;
    /** Translation key of the label, read from the namespace of the page. "Photo" by default. */
    labelInnerText?: string;
    required?: boolean;
    /** Extra classes of the field (it stretches to the full width by default). */
    className?: string;
};

const IMAGE_NAMESPACE = "image-selector";

const OVERLAY_BUTTON_CLASS = "h-8 w-8 rounded-full bg-background/80 backdrop-blur-xs hover:bg-background";

/**
 * The image field of a form: the chosen image (with arrows when there are several),
 * a button that opens the picker and a button that clears the choice.
 * Its texts live in the always loaded "image-selector" namespace.
 */
export function ImageInput({
    image,
    images: imagesProp,
    setImage,
    setImages,
    setImageSelectorModal,
    labelInnerText,
    required,
    className,
}: ImageInputPropsT) {
    // The label is a key of the page's own namespace, the rest of the texts are ours.
    const { t: translatePageText } = useTranslation();
    const { t } = useTranslation(IMAGE_NAMESPACE);
    const labelId = useId();

    const [index, setIndex] = useState<number>(0);
    const [enlargedImage, setEnlargedImage] = useState<ImageTypes | null>(null);

    const images: ImageTypes[] = image ? [image] : (imagesProp ?? []);
    // The list can get shorter outside of this component, so the saved position may no longer exist.
    const activeIndex = Math.min(index, Math.max(images.length - 1, 0));
    const activeImage: ImageTypes | undefined = images[activeIndex];

    const showAnotherImage = (step: 1 | -1): void =>
        setIndex((activeIndex + step + images.length) % images.length);

    const clearImages = (): void => {
        setImage?.(null);
        setImages?.([]);
        setIndex(0);
    };

    return (
        <div role="group" aria-labelledby={labelId} className={cn("flex w-full flex-col gap-2 max-h-[140px]", className)}>
            <Label id={labelId}>
                {labelInnerText ? translatePageText(labelInnerText) : t("image_input_label")}
                {required && (
                    <span className="text-destructive" aria-hidden>
                        {" *"}
                    </span>
                )}
            </Label>

            {activeImage ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
                    <button
                        type="button"
                        onClick={() => setEnlargedImage(activeImage)}
                        title={t("image_input_enlarge")}
                        aria-label={t("image_input_enlarge")}
                        className="block size-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={activeImage.cdn}
                            alt={activeImage.title}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="size-full object-cover"
                        />
                    </button>

                    {/* edit / clear: on top of each other in the corner */}
                    <div className="absolute inset-e-1 top-1 flex flex-col gap-1">
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            className={OVERLAY_BUTTON_CLASS}
                            title={t("image_input_edit")}
                            aria-label={t("image_input_edit")}
                            onClick={() => setImageSelectorModal(true)}
                        >
                            <RiEditLine className="size-4" aria-hidden />
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            className={OVERLAY_BUTTON_CLASS}
                            title={t("clear_selection")}
                            aria-label={t("clear_selection")}
                            onClick={clearImages}
                        >
                            <RiDeleteBinLine className="size-4" aria-hidden />
                        </Button>
                    </div>

                    {images.length > 1 && (
                        <>
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className={cn(OVERLAY_BUTTON_CLASS, "absolute inset-s-1 top-1/2 -translate-y-1/2")}
                                title={t("image_input_previous")}
                                aria-label={t("image_input_previous")}
                                onClick={() => showAnotherImage(-1)}
                            >
                                {/* the arrows point to the other side in right-to-left languages */}
                                <RiArrowLeftSLine className="size-5 rtl:-scale-x-100" aria-hidden />
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className={cn(OVERLAY_BUTTON_CLASS, "absolute inset-e-1 top-1/2 -translate-y-1/2")}
                                title={t("image_input_next")}
                                aria-label={t("image_input_next")}
                                onClick={() => showAnotherImage(1)}
                            >
                                <RiArrowRightSLine className="size-5 rtl:-scale-x-100" aria-hidden />
                            </Button>
                            <span
                                aria-live="polite"
                                className="absolute bottom-1 inset-e-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white [direction:ltr]"
                            >
                                {activeIndex + 1} / {images.length}
                            </span>
                        </>
                    )}
                </div>
            ) : (
                <Button
                    type="button"
                    variant="outline"
                    className="h-24 w-full flex-col gap-1 border-dashed text-muted-foreground"
                    onClick={() => setImageSelectorModal(true)}
                >
                    <RiCameraLine className="size-6" aria-hidden />
                    <span className="text-xs">{t("select_image")}</span>
                </Button>
            )}

            {enlargedImage && (
                <ImageMagnifier activeImage={enlargedImage} setActiveImage={setEnlargedImage} queryset={images} />
            )}
        </div>
    );
}
