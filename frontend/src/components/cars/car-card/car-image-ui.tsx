"use client"

import Image from "next/image"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import type { ImageTypes } from "@/shared/types"
import type { CarBodyId } from "../types"

/** Side-view drawings, one per body type, used when a car has no photo. */
const CABINS: Record<CarBodyId, string> = {
    sedan: "M32 28 L40 14 H80 L92 28 Z",
    coupe: "M36 28 L50 14 H74 L94 28 Z",
    roadster: "M42 28 L48 19 H52 L50 28 Z",
    tourer: "M40 28 L45 18 H49 L47 28 Z M70 28 L72 22 H76 L76 28 Z",
    suv: "M24 28 L28 12 H94 L100 28 Z",
    hatchback: "M30 28 L38 14 H78 L96 28 Z",
    minivan: "M24 28 L30 14 H92 L98 28 Z",
    pickup: "M30 28 L38 14 H62 L66 28 Z",
    microcar: "M36 28 L42 10 H78 L86 28 Z",
}

type CarImageProps = { body: CarBodyId; image?: string; alt: string; credit?: string; license?: string }

export function CarImage({ body, image, alt, credit, license }: CarImageProps) {
    const { t } = useTranslation("cars")
    const [active, setActive] = useState<ImageTypes | null>(null)

    if (image) {
        const credited = credit ? t("image_credit", { credit: license ? `${credit}, ${license}` : credit }) : ""
        // The shared magnifier takes the gallery's image shape: the car's photo, named by the car, with its credit as the description.
        const asGalleryImage = { id: 0, title: alt, cdn: image, source: "", description: credited } as ImageTypes
        return (
            <figure className="flex flex-col gap-1">
                <button
                    type="button"
                    onClick={() => setActive(asGalleryImage)}
                    aria-label={t("enlarge_image", { name: alt })}
                    className="relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-lg bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Image src={image} alt={alt} fill sizes="(min-width: 1280px) 420px, (min-width: 768px) 45vw, 100vw" className="object-cover" />
                </button>
                <ImageMagnifier activeImage={active} setActiveImage={setActive} />
                {credit && (
                    <figcaption className="text-xs text-muted-foreground">
                        {credited}
                    </figcaption>
                )}
            </figure>
        )
    }

    // A generic drawing of the body type, not this car: hidden from screen readers (the card title names the car).
    return (
        <div className="flex aspect-[3/2] w-full items-center justify-center rounded-lg bg-secondary text-highlight">
            <svg viewBox="0 0 120 50" aria-hidden="true" className="h-full w-4/5">
                <path d={CABINS[body]} fill="currentColor" opacity="0.7" />
                <rect x="6" y="28" width="108" height="10" rx="4" fill="currentColor" />
                <circle cx="30" cy="39" r="8" fill="currentColor" />
                <circle cx="92" cy="39" r="8" fill="currentColor" />
                <circle cx="30" cy="39" r="3" className="fill-secondary" />
                <circle cx="92" cy="39" r="3" className="fill-secondary" />
            </svg>
        </div>
    )
}
