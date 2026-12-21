"use client"
import type { ReactNode } from "react"
import Link from "next/link"
import { RiArticleLine } from "react-icons/ri"
import { localeDirection } from "@/shared/lib/locale-direction"

type Props = {
    href: string
    title: string
    image?: string
    /** The article's own language: the title is shown in its direction. */
    language?: string
    /** Second line (when it was read, the summary...), in the interface's language. */
    meta?: ReactNode
    /** Room at the end for a button placed over the row (e.g. "remove"). */
    withEndButton?: boolean
}

/** A small article link of the side cards (similar articles, recently read): thumbnail, title and one more line. */
export function ArticleLinkRow({ href, title, image, language, meta, withEndButton = false }: Props) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-3 rounded-lg border border-solid border-border bg-muted/40 p-2 transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${withEndButton ? "pe-8" : ""}`}
        >
            {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" loading="lazy" className="size-11 shrink-0 rounded-md object-cover" />
            ) : (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"><RiArticleLine aria-hidden /></span>
            )}
            <span className="flex min-w-0 flex-col gap-0.5">
                <span lang={language} dir={localeDirection(language)} className="line-clamp-2 text-sm font-medium leading-snug">{title}</span>
                {/* `[&_*]`: the global "* { font-size }" rule would make inner spans 14px */}
                {meta && <span className="line-clamp-1 text-xs text-muted-foreground [&_*]:[font-size:inherit]">{meta}</span>}
            </span>
        </Link>
    )
}
