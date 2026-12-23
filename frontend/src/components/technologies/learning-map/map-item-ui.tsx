"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCheckboxCircleFill, RiCheckboxBlankCircleLine } from "react-icons/ri"
import { cn } from "@/shared/lib"
import { AppRoutes } from "@/shared/routes"
import { TechLogo } from "../tech-card/tech-logo-ui"
import type { Technology } from "../types"

type Props = {
    technology: Technology
    learned: boolean
    /** False until the saved progress is read: the tick cannot be used yet. */
    ready: boolean
    onToggle: () => void
}

/** A technology on a learning map: logo, name (a link to its page), what it is, and a tick for "learned". */
export function MapItem({ technology, learned, ready, onToggle }: Props) {
    const { t } = useTranslation("technologies")

    return (
        <li className={cn("flex items-center gap-2.5 rounded-md border p-2 transition-colors", learned ? "border-highlight/60 bg-highlight/5" : "border-border")}>
            <TechLogo logo={technology.logo} size="sm" title={[technology.name, t(`category_${technology.category}`), t("created_in", { year: technology.year })].join(" · ")} />
            <div className="flex min-w-0 flex-1 flex-col">
                <Link href={AppRoutes.technology(technology.id)} title={t("map_open_item", { name: technology.name })} className="w-fit font-medium leading-tight hover:text-highlight hover:underline">
                    {technology.name}
                </Link>
                {/* the text is cut after two lines: the whole of it on hover */}
                <p title={t(`tech_${technology.id}_what`)} className="line-clamp-2 text-xs text-muted-foreground">{t(`tech_${technology.id}_what`)}</p>
            </div>
            <button
                type="button"
                onClick={onToggle}
                disabled={!ready}
                aria-pressed={learned}
                aria-label={t("map_mark_learned", { name: technology.name })}
                title={t(learned ? "map_learned" : "map_mark_learned", { name: technology.name })}
                className={cn(
                    "flex size-9 w-fit shrink-0 items-center justify-center rounded-full bg-transparent p-0 transition-colors hover:bg-highlight/10 disabled:opacity-50",
                    learned ? "text-highlight" : "text-muted-foreground",
                )}
            >
                {learned ? <RiCheckboxCircleFill aria-hidden className="size-6" /> : <RiCheckboxBlankCircleLine aria-hidden className="size-6" />}
            </button>
        </li>
    )
}
