"use client"
import { useMemo } from "react"
import { useSavedData } from "@/components/shared/hooks"
import { DEFAULT_ARTICLE_SETTINGS } from "../constants/settings"
import { useArticleSettingsStore } from "../store/article-settings-store"
import type { ArticleSettingsT } from "../types"

export type { ArticleSettingsT }
export { ARTICLE_FONT_SIZE, ARTICLE_LINE_HEIGHT, ARTICLE_WIDTH } from "../constants/settings"

/**
 * Reading settings of the article page (width, font size, colours). Changes apply instantly and are saved
 * on this device. `ready` is false until the saved settings are read (the page shows its skeleton until then).
 */
export function useArticleSettings() {
    const ready = useSavedData(useArticleSettingsStore)
    const settings = useArticleSettingsStore((state) => state.settings)
    const update = useArticleSettingsStore((state) => state.update)
    const reset = useArticleSettingsStore((state) => state.reset)

    const isDefault = useMemo(
        () => (Object.keys(DEFAULT_ARTICLE_SETTINGS) as (keyof ArticleSettingsT)[]).every(
            key => String(settings[key]).toLowerCase() === String(DEFAULT_ARTICLE_SETTINGS[key]).toLowerCase()),
        [settings],
    )

    return { settings, update, reset, isDefault, ready }
}
