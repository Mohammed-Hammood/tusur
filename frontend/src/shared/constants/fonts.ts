/**
 * Fonts the visitor can choose (site settings, lesson reader).
 * "system-ui" (the default of the site) is the interface font of the device: Segoe UI, San Francisco, Roboto, Ubuntu...
 * "times new roman" and "Noto Sans Arabic" are bundled (globals.css @font-face); the others are system fonts
 * and show only when they are installed on the device (the browser falls back otherwise).
 */
export const FONT_FAMILIES = ["system-ui", "times new roman", "sans-serif", "Noto Sans Arabic", "Helvetica Neue", "-apple-system", "Segoe UI", "BlinkMacSystemFont", "Droid Sans", "Oxygen", "Fira Sans", "Cantarell", "Ubuntu", "Roboto"] as const

/** Fonts shipped with the site (always available). */
export const BUNDLED_FONTS: readonly string[] = ["system-ui", "times new roman", "Noto Sans Arabic"]

/** "Font" value that keeps the font of the site (the one chosen in the global settings): nothing is set, the text inherits it. */
export const SITE_FONT = "site"

/** A saved font that the pickers offer, or the site font (an unknown value: e.g. a hand-edited cookie). */
export const knownFont = (font: unknown): string =>
    typeof font === "string" && (font === SITE_FONT || (FONT_FAMILIES as readonly string[]).includes(font)) ? font : SITE_FONT

/** CSS font-family for a chosen font: undefined for the site font (inherit). */
export const fontFamilyStyle = (font: string): string | undefined => (font === SITE_FONT ? undefined : font)
