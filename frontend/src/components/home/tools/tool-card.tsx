"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { AppIcon } from "@/components/shared/icons"
import type { TApp } from "@/shared/types"
import { appText } from "../lib"
import { cn } from "@/shared/lib/cn"
import { HOME_CARD, HOME_CARD_HOVER, HOME_MUTED } from "../constants"

/** A compact tool card (transparent, over the stars): its icon, its name and one line about it. The whole card is the link. */
export function ToolCard({ app }: { app: TApp }) {
    const { t } = useTranslation()
    const { title, description } = appText(t, app)

    return (
        <Link
            href={app.path}
            className={cn("group flex h-full items-start gap-3 rounded-xl p-4 transition-all hover:-translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", HOME_CARD, HOME_CARD_HOVER)}
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-highlight/20 text-white transition-colors group-hover:bg-black group-hover:text-white">
                {/* currentColor: the icon follows the text color of its box */}
                <AppIcon name={app.icon} className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-semibold leading-snug">{title}</span>
                {description && <span className={cn("line-clamp-2 text-sm", HOME_MUTED)}>{description}</span>}
            </span>
        </Link>
    )
}
