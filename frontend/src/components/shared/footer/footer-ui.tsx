"use client"
import { useMemo } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiArrowUpSLine, RiGlobalLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks/useAuth"
import { useAppsTranslation } from "@/components/shared/hooks/useAppsTranslation"
import { getVisibleApps } from "@/shared/constants/appsList"
import { AppRoutes } from "@/shared/routes"
import { cn } from "@/shared/lib/cn"
import { LanguageSwitcher } from "./language-switcher"

const linkClass = cn(
    "inline-block max-w-full truncate rounded-sm py-0.5 text-inherit no-underline opacity-80 transition",
    "hover:underline hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "underline-offset-4",
)

const headingClass = "mb-3 text-xs font-semibold uppercase tracking-wider opacity-60"

/**
 * Site footer.
 * The app links are built from `Apps` (src/shared/constants/appsList.ts): add an app there
 * (and its texts to apps.json) and it appears here automatically.
 * Colors come from the footer settings (`footer { color, background }` in the global styles).
 */
export function Footer() {
    const { t: tc } = useTranslation()
    const { t, appTitle } = useAppsTranslation()
    const { isAdmin } = useAuth()

    const apps = useMemo(() => getVisibleApps(isAdmin), [isAdmin])

    const exploreLinks = [
        { href: AppRoutes.home, label: tc("nav_home") },
        { href: AppRoutes.myProfile, label: tc("nav_profile") },
    ]

    const scrollToTop = (): void => window.scrollTo({ top: 0, behavior: "smooth" })

    return (
        <footer className="mt-auto w-full select-none text-sm">
            {/* 36px on both sides, like `main` (globals.css): the fixed sidebar (30px) sits on either edge */}
            <div className="mx-auto w-full max-w-7xl px-9 py-10">
                <div className="grid gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-14">
                    {/* Brand */}
                    <section className="flex flex-col gap-4">
                        <Link href={AppRoutes.home} className="flex w-fit items-center gap-2 text-inherit no-underline">
                            <RiGlobalLine aria-hidden className="size-7" />
                            <span className="text-base font-bold leading-tight">{tc("site_title")}</span>
                        </Link>
                        <p className="max-w-xs leading-relaxed opacity-80">{t("footer_tagline")}</p>
                        <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-60">{t("footer_language")}</span>
                            <LanguageSwitcher label={t("footer_language") as string} />
                        </div>
                    </section>

                    {/* Links */}
                    <nav
                        aria-label={t("footer_navigation_label") as string}
                        className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-4"
                    >
                        <div className="min-w-0">
                            <h2 className={headingClass}>{t("footer_explore")}</h2>
                            <ul className="flex flex-col gap-1.5">
                                {exploreLinks.map(({ href, label }) => (
                                    <li key={href} className="min-w-0">
                                        <Link href={href} title={label} className={linkClass}>{label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="min-w-0">
                                <h2 className={headingClass}>{t("apps_menu_label")}</h2>
                                <ul className="flex flex-col gap-1.5">
                                    {apps.map((app) => {
                                        const title = appTitle(app)
                                        return (
                                            <li key={app.id} className="min-w-0">
                                                <Link href={app.path} title={title} className={linkClass}>{title}</Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                    </nav>
                </div>


                <div aria-hidden className="mt-10 h-px w-full bg-current opacity-20" />

                <div className="mt-5 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
                    <strong className="text-center text-xs font-medium opacity-80 sm:text-start">
                        {tc("copyright_reserved")} © 2020 - {new Date().getFullYear()}
                    </strong>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className={cn(
                            "flex items-center gap-1 rounded-full border border-current bg-transparent px-3 py-1 text-xs text-inherit transition",
                            "opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        )}
                    >
                        <RiArrowUpSLine aria-hidden className="size-4" />
                        {t("footer_back_to_top")}
                    </button>
                </div>
            </div>
        </footer>
    )
}
