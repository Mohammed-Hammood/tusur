"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiArticleLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { EarthGlobe } from "./earth-globe"

/** Top of the home page: the site, what it offers and the way to the articles. */
export function HomeHero() {
    const { t } = useTranslation("common")

    return (
        // transparent: the star field of the home page shows through
        <section className="relative overflow-hidden rounded-2xl bg-transparent px-5 py-8 sm:px-10 sm:py-12">
            {/* text at the start, the turning Earth at the end (above it on phones) */}
            <div className="relative flex flex-col-reverse items-center gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full max-w-2xl flex-col gap-4">
                <h1 className="hero-glow-text text-3xl font-bold tracking-tight sm:text-4xl">{t("site_title")}</h1>
                <p className="hero-glow-text text-base sm:text-lg">{t("site_tagline")}</p>


                <div className="flex flex-wrap gap-2">
                    <Button asChild className="gap-1.5">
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
