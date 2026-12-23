import Image from "next/image"
import { newsSourceIcon } from "@/shared/constants/news-feeds"
import { cn } from "@/shared/lib/cn"

/** The favicon of a news source (served by this site), as small as a line of text. Decorative: the name is next to it. */
export function SourceIcon({ id, className }: { id: string; className?: string }) {
    return (
        <Image
            src={newsSourceIcon(id)}
            alt=""
            width={16}
            height={16}
            // 64px files shown at 16-20px: nothing to optimize
            unoptimized
            className={cn("size-4 shrink-0 rounded-[3px] object-contain", className)}
        />
    )
}
