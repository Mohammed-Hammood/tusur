"use client"
import { useTranslation } from "react-i18next"
import { RiSearchEyeLine } from "react-icons/ri"
import type { Technology } from "../types"
import { TechCard } from "../tech-card/tech-card-ui"

/** The technologies as cards, two a row on wide screens; a note when none match. */
export function TechnologiesGrid({ technologies }: { technologies: readonly Technology[] }) {
    const { t } = useTranslation("technologies")

    if (technologies.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-10 text-center text-card-foreground">
                <RiSearchEyeLine className="size-8 text-highlight" aria-hidden />
                <p className="font-semibold">{t("no_results_title")}</p>
                <p className="text-sm text-muted-foreground">{t("no_results_hint")}</p>
            </div>
        )
    }

    return (
        <ul className="grid gap-4 md:grid-cols-2">
            {technologies.map((technology) => (
                // the cards off screen are not laid out until they come near (the catalogue has ~300)
                <li key={technology.id} className="[contain-intrinsic-size:auto_360px] [content-visibility:auto]">
                    <TechCard technology={technology} />
                </li>
            ))}
        </ul>
    )
}
