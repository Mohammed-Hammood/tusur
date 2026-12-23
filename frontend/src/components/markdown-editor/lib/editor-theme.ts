import type { HtmlCompilerThemeT } from "@/shared/types"
import type { MarkdownEditorThemeT } from "../types"

/** Relative luminance (0 black .. 1 white) of an [r, g, b] color. */
const luminance = ([r, g, b]: number[]): number => {
    const channel = (value: number) => {
        const c = Math.min(255, Math.max(0, Number(value) || 0)) / 255
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/**
 * The editor theme to use. "auto" follows the colors the visitor chose for the site: the cards (the editor sits in
 * one), or the page behind them when the cards are mostly see-through.
 */
export function resolveEditorTheme(
    theme: MarkdownEditorThemeT,
    cards: { backgroundColor: number[]; opacity: number },
    bodyBackground: number[],
): HtmlCompilerThemeT {
    if (theme !== "auto") return theme
    const color = cards.opacity < 50 ? bodyBackground : cards.backgroundColor
    return luminance(color) < 0.4 ? "dark" : "light"
}
