/**
 * The common colors of the site's color picker (ColorSelect, next to this file).
 * - 17 families, each in 5 shades: lighter | light | default | dark | darker (Tailwind steps 100, 300, 500, 700, 900);
 * - plus white and black;
 * - every color has its values in HEX, RGB and HSL and a snake_case name: its translation key is `color_<name>` (common.json).
 */

export const COLOR_SHADES = ["lighter", "light", "default", "dark", "darker"] as const
export type ColorShadeT = (typeof COLOR_SHADES)[number]

/** The hex of each shade (lighter .. darker), in the order of COLOR_SHADES. */
const FAMILIES = {
    red: ["#fee2e2", "#fca5a5", "#ef4444", "#b91c1c", "#7f1d1d"],
    orange: ["#ffedd5", "#fdba74", "#f97316", "#c2410c", "#7c2d12"],
    amber: ["#fef3c7", "#fcd34d", "#f59e0b", "#b45309", "#78350f"],
    yellow: ["#fef9c3", "#fde047", "#eab308", "#a16207", "#713f12"],
    lime: ["#ecfccb", "#bef264", "#84cc16", "#4d7c0f", "#365314"],
    green: ["#dcfce7", "#86efac", "#22c55e", "#15803d", "#14532d"],
    teal: ["#ccfbf1", "#5eead4", "#14b8a6", "#0f766e", "#134e4a"],
    cyan: ["#cffafe", "#67e8f9", "#06b6d4", "#0e7490", "#164e63"],
    sky: ["#e0f2fe", "#7dd3fc", "#0ea5e9", "#0369a1", "#0c4a6e"],
    blue: ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"],
    indigo: ["#e0e7ff", "#a5b4fc", "#6366f1", "#4338ca", "#312e81"],
    violet: ["#ede9fe", "#c4b5fd", "#8b5cf6", "#6d28d9", "#4c1d95"],
    purple: ["#f3e8ff", "#d8b4fe", "#a855f7", "#7e22ce", "#581c87"],
    pink: ["#fce7f3", "#f9a8d4", "#ec4899", "#be185d", "#831843"],
    rose: ["#ffe4e6", "#fda4af", "#f43f5e", "#be123c", "#881337"],
    brown: ["#efe4d8", "#c9a27e", "#8b5a2b", "#6b4423", "#3e2614"],
    gray: ["#f3f4f6", "#d1d5db", "#6b7280", "#374151", "#111827"],
} as const satisfies Record<string, readonly [string, string, string, string, string]>

export type ColorFamilyT = keyof typeof FAMILIES | "neutral"

export type ColorT = {
    /** snake_case name: "light_teal", "teal", "white". */
    name: string
    /** Translation key in common.json: "color_light_teal". */
    key: string
    family: ColorFamilyT
    shade: ColorShadeT
    /** "#5eead4" */
    hex: string
    /** "rgb(94, 234, 212)" */
    rgb: string
    /** "hsl(171, 77%, 64%)" */
    hsl: string
    /** Text on this color must be light (white) to be readable. */
    dark: boolean
}

const channels = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]

export const hexToRgb = (hex: string): string => `rgb(${channels(hex).join(", ")})`

export function hexToHsl(hex: string): string {
    const [r, g, b] = channels(hex).map((value) => value / 255)
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    const d = max - min
    let h = 0
    if (d) {
        h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
        h = Math.round(h * 60 + (h < 0 ? 360 : 0))
    }
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
    return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`
}

/** WCAG relative luminance: below ~0.4 a color takes white text. */
export function isDarkColor(hex: string): boolean {
    const [r, g, b] = channels(hex).map((value) => {
        const c = value / 255
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4
}

const color = (name: string, family: ColorFamilyT, shade: ColorShadeT, hex: string): ColorT => ({
    name, key: `color_${name}`, family, shade, hex, rgb: hexToRgb(hex), hsl: hexToHsl(hex), dark: isDarkColor(hex),
})

/** Every color of the pickers, grouped by family (neutrals first), lighter to darker. */
export const COLORS: ColorT[] = [
    color("white", "neutral", "default", "#ffffff"),
    color("black", "neutral", "default", "#000000"),
    ...Object.entries(FAMILIES).flatMap(([family, shades]) =>
        shades.map((hex, i) => {
            const shade = COLOR_SHADES[i]
            return color(shade === "default" ? family : `${shade}_${family}`, family as ColorFamilyT, shade, hex)
        }),
    ),
]

/** The families in the order of the list (for the group titles: `color_family_<family>`). */
export const COLOR_FAMILIES: ColorFamilyT[] = ["neutral", ...(Object.keys(FAMILIES) as ColorFamilyT[])]

/** The color of the palette with this value (hex, rgb or hsl; any case), if there is one. */
export function findColor(value: string): ColorT | undefined {
    const v = value.trim().toLowerCase().replace(/\s+/g, "")
    return COLORS.find((c) => [c.hex, c.rgb, c.hsl].some((format) => format.replace(/\s+/g, "") === v))
}
