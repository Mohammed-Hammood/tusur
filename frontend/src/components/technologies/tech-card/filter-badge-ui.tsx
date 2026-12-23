"use client"
import type { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Badge } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import { parseFiltersFromSearch } from "../lib/filters-url"
import { useTechnologiesFiltersStore } from "../store/technologies-filters-store"

type Props = {
    /** The filters it sets, as in the address: "?country=ru", "?category=language&typing=static". */
    query: string
    /** Hover text: which filter and its value. */
    title: string
    /** Classes of the badge (colors of a status, gap for an icon). */
    className?: string
    variant?: "outline" | "secondary"
    children: ReactNode
}

/**
 * A badge of a card that filters the catalogue by its value: a button, not a link. On the catalogue the filters
 * change in place (the address follows them); on any other page the catalogue opens with them.
 */
export function FilterBadge({ query, title, className, variant = "outline", children }: Props) {
    const router = useRouter()
    const pathname = usePathname()

    const apply = () => {
        useTechnologiesFiltersStore.getState().load(parseFiltersFromSearch(query))
        if (!pathname.endsWith(AppRoutes.technologies)) router.push(`${AppRoutes.technologies}${query}`)
    }

    return (
        // bg/width/padding are explicit: the global `button` rule of globals.css paints every button grey
        <button
            type="button"
            onClick={apply}
            title={title}
            className="w-fit rounded-full bg-transparent p-0 text-inherit focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
            <Badge variant={variant} className={cn("cursor-pointer hover:border-highlight hover:text-highlight", className)}>
                {children}
            </Badge>
        </button>
    )
}
