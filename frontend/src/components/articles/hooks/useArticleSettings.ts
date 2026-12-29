"use client"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { VisitorDefaultData } from "@/shared/constants";
import { Visitor } from "@/shared/lib";
import { knownFont } from "@/shared/constants/fonts"

export type ArticleSettingsT = SettingsT["articles"]

export const ARTICLE_WIDTH = { min: 700, max: 2000, step: 10 } as const
export const ARTICLE_FONT_SIZE = { min: 12, max: 30, step: 1 } as const
export const ARTICLE_LINE_HEIGHT = { min: 1.2, max: 2.6, step: 0.05 } as const

const DEFAULTS = VisitorDefaultData.settings.articles
const SAVE_DELAY_MS = 300

const HEX = /^#[0-9a-f]{3,8}$/i

const toHex = (value: unknown, fallback: string): string => {
    if (typeof value !== "string") return fallback
    return HEX.test(value) ? value : fallback
}

const clamp = (value: unknown, { min, max }: { min: number; max: number }, fallback: number): number => {
    const n = Number(value)
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

/** Make settings coming from a cookie / localStorage safe to render. */
export const normalizeArticleSettings = (raw?: Partial<ArticleSettingsT> | null): ArticleSettingsT => ({
    ...DEFAULTS,
    // only the known settings, each checked (they come from a cookie / localStorage)
    maxWidth: clamp(raw?.maxWidth, ARTICLE_WIDTH, DEFAULTS.maxWidth),
    fontSize: clamp(raw?.fontSize, ARTICLE_FONT_SIZE, DEFAULTS.fontSize),
    // settings saved before the option existed have none: the default
    lineHeight: Math.round(clamp(raw?.lineHeight, ARTICLE_LINE_HEIGHT, DEFAULTS.lineHeight) * 100) / 100,
    backgroundColor: toHex(raw?.backgroundColor, DEFAULTS.backgroundColor),
    fontColor: toHex(raw?.fontColor, DEFAULTS.fontColor),
    // "site" = the font of the global settings; an unknown saved value falls back to it
    fontFamily: knownFont(raw?.fontFamily),
})

/**
 * Reading settings of the article page (width, font size, colours).
 * Changes apply instantly and are saved (debounced) to localStorage + the `settings` cookie,
 * so the server can render the next visit with the same values.
 */
export function useArticleSettings(initialSettings: SettingsT | null) {
    const [settings, setSettings] = useState<ArticleSettingsT>(() =>
        normalizeArticleSettings(initialSettings?.articles))
    const dirty = useRef(false)

    useEffect(() => {
        if (!dirty.current) return
        const id = setTimeout(() => {
            const visitor = new Visitor()
            visitor.setSettings({ ...visitor.getSettings(), articles: settings })
        }, SAVE_DELAY_MS)
        return () => clearTimeout(id)
    }, [settings])

    const update = useCallback((patch: Partial<ArticleSettingsT>) => {
        dirty.current = true
        setSettings(current => normalizeArticleSettings({ ...current, ...patch }))
    }, [])

    const reset = useCallback(() => {
        dirty.current = true
        setSettings(normalizeArticleSettings(DEFAULTS))
    }, [])

    const isDefault = useMemo(
        () => (Object.keys(DEFAULTS) as (keyof ArticleSettingsT)[]).every(
            key => settings[key].toString().toLowerCase() === DEFAULTS[key].toString().toLowerCase()),
        [settings],
    )

    return { settings, update, reset, isDefault }
}
