import i18nConfig from "@/shared/i18n/i18n-config"
import type { TApp, VisitorTypes } from "@/shared/types"

export type RecentAppT = { app: TApp; lastVisit: number; visits: number }

/** "/ar/articles/5" -> "/articles/5" (the locale prefix is optional in the address). */
export const withoutLocale = (path: string): string => {
    const parts = path.split("?")[0].split("/")
    if (i18nConfig.locales.includes(parts[1] as LocaleT)) parts.splice(1, 1)
    return parts.join("/") || "/"
}

/** Old addresses of apps that moved: visits saved under them still count for the app. */
const MOVED_APPS: Record<string, string> = {
    "/photo-gallery": "/images",
    "/goals": "/progress-tracker",
}

/** "/photo-gallery/x" -> "/images/x" (see MOVED_APPS); other paths stay as they are. */
const currentPath = (path: string): string => {
    const base = `/${path.split("/")[1] ?? ""}`
    return base in MOVED_APPS ? MOVED_APPS[base] + path.slice(base.length) : path
}

/** The first segment of an app's address ("/currency-converter/USD-EUR" -> "/currency-converter"). */
const appBase = (app: TApp): string => `/${app.path.split("?")[0].split("/")[1] ?? ""}`

/**
 * The apps opened on this device, the most recent first.
 * Every page of an app counts for it (an article, a lesson...), so visits are summed per app.
 */
export function recentApps(visited: VisitorTypes["visited_pages"], apps: TApp[], limit: number): RecentAppT[] {
    const byApp = new Map<number, RecentAppT>()
    for (const page of visited) {
        const path = currentPath(withoutLocale(page.path))
        const app = apps.find((item) => {
            const base = appBase(item)
            return base !== "/" && (path === base || path.startsWith(`${base}/`))
        })
        if (!app) continue
        const lastVisit = Date.parse(page.last_time_visited_at)
        if (Number.isNaN(lastVisit)) continue
        const current = byApp.get(app.id)
        byApp.set(app.id, {
            app,
            lastVisit: Math.max(current?.lastVisit ?? 0, lastVisit),
            visits: (current?.visits ?? 0) + (page.times || 1),
        })
    }
    return [...byApp.values()].sort((a, b) => b.lastVisit - a.lastVisit).slice(0, limit)
}

