import { isContentLanguage } from "@/components/shared/language-select/languages"
import { knownFont } from "@/shared/constants/fonts"
import { TRANSLATORS } from "@/shared/constants/languages-reader"
import { createPersistedStore } from "@/shared/lib/persisted-store"
import { ARTICLE_FONT_SIZE, ARTICLE_LINE_HEIGHT, ARTICLE_WIDTH, DEFAULT_ARTICLE_SETTINGS } from "../constants/settings"
import type { ArticleSettingsT } from "../types"

const HEX = /^#[0-9a-f]{3,8}$/i
const D = DEFAULT_ARTICLE_SETTINGS

const hex = (value: unknown, fallback: string): string => (typeof value === "string" && HEX.test(value) ? value : fallback)
const clamp = (value: unknown, { min, max }: { min: number; max: number }, fallback: number): number =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

/** Settings with every value valid (anything read back, or a change from the settings card). */
export function repairArticleSettings(saved: unknown): ArticleSettingsT {
    const raw = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof ArticleSettingsT, unknown>>
    return {
        maxWidth: clamp(raw.maxWidth, ARTICLE_WIDTH, D.maxWidth),
        fontSize: clamp(raw.fontSize, ARTICLE_FONT_SIZE, D.fontSize),
        lineHeight: Math.round(clamp(raw.lineHeight, ARTICLE_LINE_HEIGHT, D.lineHeight) * 100) / 100,
        backgroundColor: hex(raw.backgroundColor, D.backgroundColor),
        fontColor: hex(raw.fontColor, D.fontColor),
        // "site" = the font of the global settings; an unknown value falls back to it
        fontFamily: knownFont(raw.fontFamily),
        translator: TRANSLATORS.includes(raw.translator as never) ? raw.translator as ArticleSettingsT["translator"] : D.translator,
        translateTo: raw.translateTo === "ui" || (typeof raw.translateTo === "string" && isContentLanguage(raw.translateTo))
            ? raw.translateTo
            : D.translateTo,
    }
}

type ArticleSettingsStore = {
    settings: ArticleSettingsT
    update: (patch: Partial<ArticleSettingsT>) => void
    reset: () => void
}

/** Reading settings of the article page (width, font, colours, translation of a selection). */
export const useArticleSettingsStore = createPersistedStore<ArticleSettingsStore, { settings: ArticleSettingsT }>(
    (set, get) => ({
        settings: DEFAULT_ARTICLE_SETTINGS,
        update: (patch) => set({ settings: repairArticleSettings({ ...get().settings, ...patch }) }),
        reset: () => set({ settings: DEFAULT_ARTICLE_SETTINGS }),
    }),
    {
        name: "article-settings",
        version: 1,
        // the sliders change the values continuously
        saveDelay: 300,
        save: ({ settings }) => ({ settings }),
        repair: (saved) => ({ settings: repairArticleSettings((saved as { settings?: unknown } | null)?.settings) }),
    },
)
