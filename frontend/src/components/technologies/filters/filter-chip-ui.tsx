"use client"
import { cn } from "@/shared/lib"

type FilterChipProps = {
    label: string
    pressed: boolean
    onToggle: () => void
}

/** A toggle button of one filter value (a category, an era...). */
export function FilterChip({ label, pressed, onToggle }: FilterChipProps) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onToggle}
            // bg/text/width are explicit: the global `button` rule of globals.css paints every button grey and fit-content
            className={cn(
                "w-fit rounded-md border px-2.5 py-1 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                pressed ? "border-highlight bg-highlight/10 text-highlight" : "border-border bg-transparent text-inherit hover:bg-accent",
            )}
        >
            {label}
        </button>
    )
}
