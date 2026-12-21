"use client"
import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/shared/shadcn-ui"

// Different widths so the placeholder looks like a real justified gallery.
// (Full class names, so Tailwind can see them.)
const WIDTHS = [
    "w-[300px]", "w-[220px]", "w-[260px]", "w-[340px]", "w-[200px]", "w-[280px]",
    "w-[240px]", "w-[320px]", "w-[210px]", "w-[290px]", "w-[250px]", "w-[310px]",
]

/** Placeholder with the same layout as <ImagesGrid/>, shown while images load. */
export function ImagesGridSkeleton({ count = 12 }: { count?: number }) {
    const { t } = useTranslation("images")
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-wrap justify-center gap-1.5">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => (
                <Skeleton
                    key={i}
                    aria-hidden
                    className={`h-[200px] max-w-full rounded-sm max-[750px]:w-full ${WIDTHS[i % WIDTHS.length]}`}
                />
            ))}
        </div>
    )
}
