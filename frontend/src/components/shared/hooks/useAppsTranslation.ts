"use client"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"
import type { TApp } from "@/shared/types";

type AppText = Pick<TApp, "title"> & Partial<Pick<TApp, "description">>

/** "traveling_Salesman_Problem_app_title" -> "Traveling Salesman Problem" (used only when no translation exists). */
const humanize = (key: string): string => {
    const text = key.replace(/_app_(title|description)$/, "").replace(/[_-]+/g, " ").trim()
    return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Translates app titles and descriptions from `apps.json`.
 *
 * Works in every component (header, footer, path bar, pages), because the
 * "apps" namespace is always loaded by `initTranslations`.
 * - a missing/empty translation falls back to the English text, then to a readable version of the key;
 * - an app that is added to `Apps` without translations still gets a sensible title.
 */
export function useAppsTranslation() {
    const { t } = useTranslation("apps")

    const translate = useCallback(
        (key: string, fallback: string): string => {
            if (!key) return fallback
            const value = t(key, { defaultValue: fallback, nsSeparator: false, keySeparator: false }) as string
            return value && value.trim() ? value : fallback
        },
        [t],
    )

    const appTitle = useCallback((app: AppText): string => translate(app.title, humanize(app.title)), [translate])
    const appDescription = useCallback((app: AppText): string => translate(app.description ?? "", ""), [translate])

    return { t, appTitle, appDescription }
}
