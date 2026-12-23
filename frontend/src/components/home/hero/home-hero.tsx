"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiArrowRightLine, RiArticleLine, RiCloseLine, RiSearchLine } from "react-icons/ri"
import { Button, Input } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { cn } from "@/shared/lib/cn"
import { HERO_GLOW_TEXT } from "../constants"
import { EarthGlobe } from "./earth-globe"
import { RainSoundToggle } from "./rain-sound-toggle"

type Props = {
    query: string
    onQueryChange: (query: string) => void
    toolsCount: number
}

/** Top of the home page: the site, what it offers, a search over the tools and the two main ways in. */
export function HomeHero({ query, onQueryChange, toolsCount }: Props) {
    const { t } = useTranslation("common")

    return (
        // transparent: the star field of the home page shows through
        <section className="relative overflow-hidden rounded-2xl bg-transparent px-5 py-8 sm:px-10 sm:py-12">
            {/* off by default: the visitor turns the rain on */}
            <RainSoundToggle className="absolute inset-e-3 top-3 z-10" />
            {/* text and search at the start, the turning Earth at the end (above them on phones) */}
            <div className="relative flex flex-col-reverse items-center gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full max-w-2xl flex-col gap-4">
                <h1 className={cn(HERO_GLOW_TEXT, "text-3xl font-bold tracking-tight sm:text-4xl")}>{t("site_title")}</h1>
                <p className={cn(HERO_GLOW_TEXT, "text-base sm:text-lg")}>{t("site_tagline")}</p>

                <form role="search" onSubmit={e => e.preventDefault()} className="relative mt-1">
                    <RiSearchLine aria-hidden className="absolute inset-s-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={query}
                        onChange={e => onQueryChange(e.target.value)}
                        placeholder={t("home_search_placeholder", { count: toolsCount })}
                        aria-label={t("home_search_label")}
                        className="h-12 rounded-xl ps-10 pe-10 text-base bg-transparent text-white"
                        autoComplete="off"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => onQueryChange("")}
                            aria-label={t("home_search_clear")}
                            className="absolute inset-e-3 top-1/2 -translate-y-1/2 rounded bg-transparent p-1 text-muted-foreground hover:text-foreground"
                        >
                            <RiCloseLine aria-hidden className="size-4" />
                        </button>
                    )}
                </form>

                <div className="flex flex-wrap gap-2">
                    <Button asChild className="gap-1.5">
                        <Link href={AppRoutes.apps}>
                            {t("home_browse_tools")} <RiArrowRightLine aria-hidden className="rtl:-scale-x-100" />
                        </Link>
                    </Button>
                    <Button asChild variant="outline" className="gap-1.5">
                        <Link href={AppRoutes.articles}>
                            <RiArticleLine aria-hidden /> {t("home_read_articles")}
                        </Link>
                    </Button>
                </div>
            </div>
            <EarthGlobe className="size-36 sm:size-48 lg:size-60" />
            </div>
        </section>
    )
}
