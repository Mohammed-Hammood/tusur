import type { TFunction } from "i18next"
import type { TApp } from "@/shared/types"

/** "typing_speed_test_app_title" -> "Typing speed test" (only when no translation exists). */
const humanize = (key: string): string => {
    const text = key.replace(/_app_(title|description)$/, "").replace(/[_-]+/g, " ").trim()
    return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Title and description of an app from apps.json (always loaded), with a readable fallback. */
export const appText = (t: TFunction, app: Pick<TApp, "title" | "description">) => ({
    title: (t(app.title, { ns: "apps", defaultValue: humanize(app.title) }) as string) || humanize(app.title),
    description: app.description ? (t(app.description, { ns: "apps", defaultValue: "" }) as string) : "",
})

/** The apps whose title, description or search tags contain the query (any language). */
export function searchApps(apps: TApp[], query: string, t: TFunction): TApp[] {
    const q = query.trim().toLowerCase()
    if (!q) return apps
    return apps.filter(app => {
        const { title, description } = appText(t, app)
        return title.toLowerCase().includes(q) || description.toLowerCase().includes(q) || app.tags.some(tag => tag.includes(q))
    })
}
