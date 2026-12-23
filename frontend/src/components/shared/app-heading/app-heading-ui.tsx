import type { ReactNode } from "react"
import { AppIcon, type AppIconName } from "@/components/shared/icons/app-icon"
import { cn } from "@/shared/lib/cn"

type Props = {
    /** The app's icon: the `icon` of its entry in the apps list, the one of the sidebar and the header. */
    icon: AppIconName
    children: ReactNode
    /** "span" inside a heading that is already one (the toggle of a collapsible title card). */
    as?: "h1" | "span"
    className?: string
}

/** The title of a mini-app's title card: its icon in the accent color, then its name. */
export function AppHeading({ icon, children, as: Tag = "h1", className }: Props) {
    return (
        <Tag className={cn("flex items-center gap-2 text-2xl font-bold tracking-tight", className)}>
            <AppIcon name={icon} className="size-7 shrink-0 text-highlight" />
            {children}
        </Tag>
    )
}
