import type { CSSProperties } from "react"
import { isDarkColor } from "@/components/shared/color-select/colors"
import type { HadithReadingT } from "../types"

/**
 * The style of a hadith card from the reading settings. The text sizes come from `--hadith-font-size` and
 * `--hadith-line-height` (see HadithCard). A chosen background replaces the theme colours of the card, and the text
 * turns black or white so it stays readable on it; the muted text, borders and the grades panel follow it.
 */
export function hadithCardStyle({ fontSize, lineHeight, fontFamily, backgroundColor }: HadithReadingT): CSSProperties {
    const style: Record<string, string | number> = {
        "--hadith-font-size": `${fontSize}px`,
        "--hadith-line-height": lineHeight,
        // the chosen font first; Amiri and Noto Sans Arabic draw the Arabic letters if it has none
        "--hadith-font": `"${fontFamily}", "Amiri", "Noto Sans Arabic", serif`,
    }
    if (backgroundColor) {
        // the theme utilities read these variables (globals.css: `--cards-*` and the shadcn HSL channels)
        const dark = isDarkColor(backgroundColor)
        Object.assign(style, {
            "--cards-bg": backgroundColor,
            "--cards-color": dark ? "#ffffff" : "#000000",
            "--muted-foreground": dark ? "0 0% 82%" : "0 0% 28%",
            "--muted": dark ? "0 0% 100% / 0.1" : "0 0% 0% / 0.06",
            "--border": dark ? "0 0% 100% / 0.25" : "0 0% 0% / 0.15",
        })
    }
    return style as CSSProperties
}
