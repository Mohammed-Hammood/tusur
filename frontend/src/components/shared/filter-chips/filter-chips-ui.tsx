"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine } from "react-icons/ri"
import { badgeVariants, Button } from "@/components/shared/shadcn-ui"
import { HIGHLIGHT_BADGE_CLASS } from "@/shared/constants/badges"
import { cn } from "@/shared/lib/cn"

export type FilterChipData = {
    key: string
    label: string
    /** Shown before the label, e.g. a country flag. */
    icon?: ReactNode
    remove: () => void
}

/**
 * The removable chips of the active filters and the Reset button, at the end of a Filters side card.
 * Nothing when no filter is active.
 */
export function FilterChips({ chips, onReset }: { chips: readonly FilterChipData[]; onReset: () => void }) {
    const { t } = useTranslation("common")
    if (chips.length === 0) return null

    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{t("active_filters")}</p>
            <div className="flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                    // the whole chip is the button: a click anywhere on it removes the filter
                    <button
                        key={chip.key}
                        type="button"
                        onClick={chip.remove}
                        aria-label={t("remove_filter", { name: chip.label })}
                        title={t("remove_filter", { name: chip.label })}
                        className={cn(
                            badgeVariants({ variant: "outline" }),
                            HIGHLIGHT_BADGE_CLASS,
                            "w-fit gap-1 pe-1.5 ps-2 hover:bg-highlight/20 focus:ring-offset-0 focus-visible:outline-hidden",
                        )}
                    >
                        {chip.icon}
                        <span dir="auto">{chip.label}</span>
                        <RiCloseLine className="size-3 shrink-0" aria-hidden />
                    </button>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={onReset}>
                    {t("reset_filters")}
                </Button>
            </div>
        </div>
    )
}
