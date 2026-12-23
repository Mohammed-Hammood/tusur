import { cn } from "@/shared/lib"
import { getLogoFill } from "../lib/logo-color"
import type { TechnologyLogo } from "../types"

/** Box, icon and emoji sizes: xs in link chips, sm on learning maps, md on cards. */
const SIZES = {
    xs: { box: "size-5 rounded", icon: "size-3.5", emoji: "text-xs" },
    sm: { box: "size-9 rounded-lg", icon: "size-5", emoji: "text-lg" },
    md: { box: "size-12 rounded-lg", icon: "size-7", emoji: "text-2xl" },
} as const

type Props = {
    logo: TechnologyLogo
    size?: keyof typeof SIZES
    /** Hover text. */
    title?: string
}

/** The technology's logo (Simple Icons path in its brand color), or an emoji when it has none. */
export function TechLogo({ logo, size = "md", title }: Props) {
    const classes = SIZES[size]
    return (
        <span aria-hidden title={title} className={cn("flex shrink-0 items-center justify-center bg-secondary text-secondary-foreground", classes.box)}>
            {logo.type === "icon" ? (
                <svg viewBox="0 0 24 24" className={classes.icon} fill={getLogoFill(logo.hex) ?? "currentColor"}>
                    <path d={logo.path} />
                </svg>
            ) : (
                <span className={cn("leading-none", classes.emoji)}>{logo.value}</span>
            )}
        </span>
    )
}
