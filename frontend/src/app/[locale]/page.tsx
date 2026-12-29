"use client"
import { useMemo } from "react"
import { useAuth } from "@/components/shared/hooks/useAuth"
import { ContinueApps, HomeHero, LatestArticles, StarsBackground, ToolsByCategory } from "@/components/home"
import { getVisibleApps } from "@/shared/constants/appsList"

/**
 * Home page of the site: what it is (hero), the apps opened last on this device,
 * every app grouped by category, and the newest articles.
 */
export default function HomePage() {
    const { isAdmin } = useAuth()
    const apps = useMemo(() => getVisibleApps(isAdmin), [isAdmin])

    return (
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-8" id="pdf-content">
            <StarsBackground />
            <HomeHero />
            <ContinueApps apps={apps} />
            <ToolsByCategory apps={apps} />
            <LatestArticles />
        </main>
    )
}
