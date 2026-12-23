"use client"
import { useMemo, useState } from "react"
import { useAuth } from "@/components/shared/hooks/useAuth"
import { ContinueApps, HomeHero, LatestArticles, StarsBackground, ToolsByCategory } from "@/components/home"
import { getVisibleApps } from "@/shared/constants/apps-list"

/**
 * Home page of the site: what it is and a search over the tools (hero), the tools opened last on this device,
 * every tool grouped by category, and the newest articles. While searching, only the matching tools are shown.
 */
export default function HomePage() {
    const { isAdmin } = useAuth()
    const apps = useMemo(() => getVisibleApps(isAdmin), [isAdmin])
    const [query, setQuery] = useState("")
    const searching = query.trim().length > 0

    return (
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-8" id="pdf-content">
            <StarsBackground />
            <HomeHero query={query} onQueryChange={setQuery} toolsCount={apps.length} />
            {!searching && <ContinueApps apps={apps} />}
            <ToolsByCategory apps={apps} query={query} />
            {!searching && <LatestArticles />}
        </main>
    )
}
