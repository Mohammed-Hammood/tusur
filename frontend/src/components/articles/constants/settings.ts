import type { ArticleSettingsT } from "../types"

export const ARTICLE_WIDTH = { min: 700, max: 2000, step: 10 } as const
export const ARTICLE_FONT_SIZE = { min: 12, max: 30, step: 1 } as const
export const ARTICLE_LINE_HEIGHT = { min: 1.2, max: 2.6, step: 0.05 } as const

export const DEFAULT_ARTICLE_SETTINGS: ArticleSettingsT = {
    backgroundColor: "#FFFFFF",
    fontColor: "#000000",
    fontFamily: "site",
    fontSize: 14,
    lineHeight: 1.75,
    maxWidth: 1000,
    translator: "google",
    translateTo: "ui",
}
