"use client"
import { useTranslation } from "react-i18next"
import { RiCloseLine } from "react-icons/ri"
import { cn } from "@/shared/lib"
import { technologyById } from "../lib/technologies-data"
import { TechLogo } from "../tech-card/tech-logo-ui"

type Props = {
    /** Id of the step's title, for the group's name. */
    labelledBy: string
    /** The options that go with the choices made so far. */
    options: readonly string[]
    pick?: string
    /** Chooses an option, or clears the choice with null (clicking the chosen option again clears it too). */
    onPick: (id: string | null) => void
}

/** The options of a "pick one" step as chips: choosing one narrows the steps after it. */
export function PathChoice({ labelledBy, options, pick, onPick }: Props) {
    const { t } = useTranslation("technologies")

    return (
        <div className="flex flex-col gap-2 rounded-md border border-dashed border-highlight/50 bg-highlight/5 p-2.5">
            <p className="text-xs font-medium text-muted-foreground">{pick ? t("map_choice_made") : t("map_choice_prompt")}</p>
            <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-1.5">
                {options.map((id) => {
                    const technology = technologyById(id)
                    if (!technology) return null
                    const chosen = pick === id
                    return (
                        <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={chosen}
                            title={chosen ? t("map_choice_clear_title", { name: technology.name }) : t("map_choice_title", { name: technology.name })}
                            onClick={() => onPick(chosen ? null : id)}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-highlight",
                                chosen ? "border-highlight bg-highlight text-white" : "border-border bg-card hover:border-highlight hover:text-highlight",
                            )}
                        >
                            <TechLogo logo={technology.logo} size="xs" />
                            {technology.name}
                        </button>
                    )
                })}
                {pick && (
                    <button
                        type="button"
                        onClick={() => onPick(null)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm text-muted-foreground hover:text-highlight"
                    >
                        <RiCloseLine aria-hidden className="size-4" />
                        {t("map_choice_clear")}
                    </button>
                )}
            </div>
        </div>
    )
}
