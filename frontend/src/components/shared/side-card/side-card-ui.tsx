"use client"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiArrowDownSLine, RiEqualizerLine } from "react-icons/ri"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/shared/shadcn-ui/collapsible"
import { cn } from "@/shared/lib"

/** Same breakpoint as the `lg:` Tailwind prefix used by the side column. */
const DESKTOP_QUERY = "(min-width: 1024px)"

const subscribeDesktop = (onChange: () => void) => {
    const media = window.matchMedia(DESKTOP_QUERY)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
}
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches
/** The server does not know the screen size. */
const getServerDesktop = () => null

// buttons and fields inside the card follow its colors: see the `.bg-card` rules at the end of styles/globals.css
const CARD_CLASS = "flex w-full flex-col rounded-lg border border-border bg-card text-card-foreground"
const BODY_CLASS = "flex flex-col gap-4 px-3 pb-3 pt-1"

type ColumnProps = {
    children: ReactNode
    className?: string
}

/**
 * Wrapper for a page that has a side column. Put `<SideColumn>` first: `dir` places it on the
 * left for LTR and on the right for RTL. On mobile it stacks above the main content.
 */
export function SideLayout({ children, className }: ColumnProps) {
    // the main column (everything next to the <aside>) always fills the rest of the row,
    // also when it has little content (e.g. the last page of a list with 2 cards)
    return <div className={cn("flex flex-col gap-4 lg:flex-row lg:items-start lg:[&>:not(aside)]:min-w-0 lg:[&>:not(aside)]:flex-1", className)}>{children}</div>
}

/** Side column at the start of the page: full width on mobile, at most 420px on desktop. */
export function SideColumn({ children, className, "aria-label": ariaLabel }: ColumnProps & { "aria-label"?: string }) {
    return (
        <aside aria-label={ariaLabel} className={cn("flex w-full flex-col gap-4 lg:sticky lg:top-[65px] lg:max-w-[420px] lg:shrink-0", className)}>
            {children}
        </aside>
    )
}

type SideCardProps = {
    children: ReactNode
    className?: string
}

/** Plain (not collapsible) side card, e.g. the mini-app title and description. */
export function SideCard({ children, className }: SideCardProps) {
    return <section className={cn(CARD_CLASS, "gap-4 p-3", className)}>{children}</section>
}

type CollapsibleSideCardProps = {
    title: ReactNode
    /** Plain-text title used in the translated aria-label of the toggle button. */
    label: string
    children: ReactNode
    className?: string
    /** Wraps the toggle button in a heading (e.g. "h1" for the title card of a page). */
    headingAs?: "h1" | "h2" | "h3"
}

/**
 * Collapsible side card for settings, filters and history.
 * Starts expanded on desktop and collapsed on mobile.
 */
export function CollapsibleSideCard({ title, label, children, className, headingAs: Heading }: CollapsibleSideCardProps) {
    const { t } = useTranslation()
    const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktop, getServerDesktop)
    // `null` until the user toggles the card: it then follows the screen size.
    const [userOpen, setUserOpen] = useState<boolean | null>(null)
    // Before hydration `isDesktop` is null: render expanded and let CSS hide it on mobile,
    // so there is no layout jump on desktop.
    const open = userOpen ?? isDesktop
    const isOpen = open ?? true

    const trigger = (
        <CollapsibleTrigger
            type="button"
            aria-label={t(isOpen ? "hide_section" : "show_section", { ns: "common", title: label })}
            // bg/text/width are explicit: the global `button` rule of globals.css paints every button grey and fit-content
            className="flex w-full items-center justify-between gap-2 rounded-lg bg-transparent p-3 text-start text-sm font-semibold text-card-foreground hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
            <span>{title}</span>
            <RiArrowDownSLine
                aria-hidden
                className={cn("size-5 shrink-0 transition-transform", isOpen && "rotate-180")}
            />
        </CollapsibleTrigger>
    )

    return (
        <Collapsible open={isOpen} onOpenChange={setUserOpen} asChild>
            <section className={cn(CARD_CLASS, className)}>
                {Heading ? <Heading className="m-0">{trigger}</Heading> : trigger}
                <CollapsibleContent className={cn(BODY_CLASS, open === null && "max-lg:hidden")}>
                    {children}
                </CollapsibleContent>
            </section>
        </Collapsible>
    )
}

type ControlPanelCardProps = {
    children: ReactNode
    className?: string
}

/**
 * The "Control panel" side card of a page: its add / edit / delete / import / export / analytics buttons
 * (never inside the filters or settings cards). Collapsible like the other side cards.
 */
export function ControlPanelCard({ children, className }: ControlPanelCardProps) {
    const { t } = useTranslation()
    const label = t("control_panel", { ns: "common" })

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiEqualizerLine aria-hidden /> {label}</span>}
            label={label}
            className={className}
        >
            {children}
        </CollapsibleSideCard>
    )
}
