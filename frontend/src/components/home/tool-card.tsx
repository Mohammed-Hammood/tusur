"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { AppIcon } from "@/components/shared/icons"
import type { TApp } from "@/shared/types"
import { appText } from "./lib"

/** A compact tool card: its icon in the theme's primary color, its name and one line about it. The whole card is the link. */
export function ToolCard({ app }: { app: TApp }) {
    const { t } = useTranslation()
    const { title, description } = appText(t, app)

    return (
        <Link
            href={app.path}
            className="group flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                {/* currentColor: the icon follows the text color of its box (primary, then white on hover) */}
                <AppIcon name={app.icon} className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-semibold leading-snug">{title}</span>
                {description && <span className="line-clamp-2 text-sm text-muted-foreground">{description}</span>}
            </span>
        </Link>
    )
}
