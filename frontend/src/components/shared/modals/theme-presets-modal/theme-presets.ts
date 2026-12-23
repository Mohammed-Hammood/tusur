import { DEFAULT_SETTINGS } from "@/shared/constants/settings";

type RGBA = [number, number, number, number];

/** The colors a ready theme sets (everything else of the settings is kept: visibility, sidebar side, font...). */
export type ThemePresetT = {
    id: string;
    /** header, sidebar and footer */
    layout: { background: RGBA; text: RGBA; margins: RGBA; opacity: number; hover: string };
    body: RGBA;
    cards: { background: RGBA; text: RGBA };
    progressBar: RGBA;
};

const WHITE: RGBA = [255, 255, 255, 1];
const defaults = DEFAULT_SETTINGS;

/** Shades of one color, from very light (50) to almost black (950) (Tailwind palettes). */
type PaletteT = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950, string>

const hex = (value: string, alpha = 1): RGBA => [
    parseInt(value.slice(1, 3), 16), parseInt(value.slice(3, 5), 16), parseInt(value.slice(5, 7), 16), alpha,
]

/** Color families of the themes: every family gives five themes (lighter .. darker). */
const FAMILIES: Record<string, PaletteT> = {
    teal: { 50: "#f0fdfa", 100: "#ccfbf1", 200: "#99f6e4", 300: "#5eead4", 400: "#2dd4bf", 500: "#14b8a6", 600: "#0d9488", 700: "#0f766e", 800: "#115e59", 900: "#134e4a", 950: "#042f2e" },
    ocean: { 50: "#eff6ff", 100: "#dbeafe", 200: "#bfdbfe", 300: "#93c5fd", 400: "#60a5fa", 500: "#3b82f6", 600: "#2563eb", 700: "#1d4ed8", 800: "#1e40af", 900: "#1e3a8a", 950: "#172554" },
    forest: { 50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: "#86efac", 400: "#4ade80", 500: "#22c55e", 600: "#16a34a", 700: "#15803d", 800: "#166534", 900: "#14532d", 950: "#052e16" },
    sunset: { 50: "#fff7ed", 100: "#ffedd5", 200: "#fed7aa", 300: "#fdba74", 400: "#fb923c", 500: "#f97316", 600: "#ea580c", 700: "#c2410c", 800: "#9a3412", 900: "#7c2d12", 950: "#431407" },
    violet: { 50: "#f5f3ff", 100: "#ede9fe", 200: "#ddd6fe", 300: "#c4b5fd", 400: "#a78bfa", 500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9", 800: "#5b21b6", 900: "#4c1d95", 950: "#2e1065" },
    rose: { 50: "#fff1f2", 100: "#ffe4e6", 200: "#fecdd3", 300: "#fda4af", 400: "#fb7185", 500: "#f43f5e", 600: "#e11d48", 700: "#be123c", 800: "#9f1239", 900: "#881337", 950: "#4c0519" },
    amber: { 50: "#fffbeb", 100: "#fef3c7", 200: "#fde68a", 300: "#fcd34d", 400: "#fbbf24", 500: "#f59e0b", 600: "#d97706", 700: "#b45309", 800: "#92400e", 900: "#78350f", 950: "#451a03" },
    indigo: { 50: "#eef2ff", 100: "#e0e7ff", 200: "#c7d2fe", 300: "#a5b4fc", 400: "#818cf8", 500: "#6366f1", 600: "#4f46e5", 700: "#4338ca", 800: "#3730a3", 900: "#312e81", 950: "#1e1b4b" },
    cyan: { 50: "#ecfeff", 100: "#cffafe", 200: "#a5f3fc", 300: "#67e8f9", 400: "#22d3ee", 500: "#06b6d4", 600: "#0891b2", 700: "#0e7490", 800: "#155e75", 900: "#164e63", 950: "#083344" },
    pink: { 50: "#fdf2f8", 100: "#fce7f3", 200: "#fbcfe8", 300: "#f9a8d4", 400: "#f472b6", 500: "#ec4899", 600: "#db2777", 700: "#be185d", 800: "#9d174d", 900: "#831843", 950: "#500724" },
    slate: { 50: "#f8fafc", 100: "#f1f5f9", 200: "#e2e8f0", 300: "#cbd5e1", 400: "#94a3b8", 500: "#64748b", 600: "#475569", 700: "#334155", 800: "#1e293b", 900: "#0f172a", 950: "#020617" },
    stone: { 50: "#fafaf9", 100: "#f5f5f4", 200: "#e7e5e4", 300: "#d6d3d1", 400: "#a8a29e", 500: "#78716c", 600: "#57534e", 700: "#44403c", 800: "#292524", 900: "#1c1917", 950: "#0c0a09" },
}

export const THEME_SHADES = ["lighter", "light", "default", "dark", "darker"] as const
export type ThemeShadeT = (typeof THEME_SHADES)[number]

/** How a shade uses the palette: the same rules for every family, so all the themes are consistent. */
const shadeOf = (c: PaletteT, shade: ThemeShadeT): Omit<ThemePresetT, "id"> => {
    switch (shade) {
        case "lighter":
            return { layout: { background: hex(c[100]), text: hex(c[900]), margins: hex(c[200]), opacity: 100, hover: c[200] }, body: hex(c[50]), cards: { background: WHITE, text: hex(c[900]) }, progressBar: hex(c[300]) }
        case "light":
            return { layout: { background: hex(c[300]), text: hex(c[950]), margins: hex(c[400]), opacity: 100, hover: c[400] }, body: hex(c[50]), cards: { background: WHITE, text: hex(c[900]) }, progressBar: hex(c[400]) }
        case "default":
            return { layout: { background: hex(c[600]), text: WHITE, margins: hex(c[700]), opacity: 100, hover: c[700] }, body: hex(c[50]), cards: { background: WHITE, text: hex(c[900]) }, progressBar: hex(c[500]) }
        case "dark":
            return { layout: { background: hex(c[800]), text: WHITE, margins: hex(c[900]), opacity: 100, hover: c[900] }, body: hex(c[100]), cards: { background: WHITE, text: hex(c[950]) }, progressBar: hex(c[600]) }
        case "darker":
            return { layout: { background: hex(c[950]), text: hex(c[100]), margins: hex(c[800]), opacity: 100, hover: c[800] }, body: hex(c[900]), cards: { background: hex(c[800]), text: hex(c[50]) }, progressBar: hex(c[500]) }
    }
}

/** Themes that are not part of a family (the default look of the site and two neutrals). */
export const SINGLE_THEMES: ThemePresetT[] = [
    {
        id: "classic",
        layout: { background: defaults.header.backgroundColor as RGBA, text: defaults.header.color as RGBA, margins: defaults.header.marginsColor as RGBA, opacity: defaults.header.opacity, hover: defaults.sidebar.hoverColor },
        body: defaults.body.backgroundColor as RGBA,
        cards: { background: defaults.cards.backgroundColor as RGBA, text: defaults.cards.color as RGBA },
        progressBar: defaults.progressBar.backgroundColor as RGBA,
    },
    {
        id: "light",
        layout: { background: WHITE, text: [15, 23, 42, 1], margins: [226, 232, 240, 1], opacity: 100, hover: "#e2e8f0" },
        body: [248, 250, 252, 1],
        cards: { background: WHITE, text: [15, 23, 42, 1] },
        progressBar: [99, 102, 241, 1],
    },
    {
        id: "midnight",
        layout: { background: [15, 23, 42, 1], text: WHITE, margins: [51, 65, 85, 1], opacity: 100, hover: "#334155" },
        body: [2, 6, 23, 1],
        cards: { background: [30, 41, 59, 1], text: [226, 232, 240, 1] },
        progressBar: [56, 189, 248, 1],
    },
]

/** The five themes of every family, id "teal-light" etc. */
export const FAMILY_THEMES: Record<string, ThemePresetT[]> = Object.fromEntries(
    Object.entries(FAMILIES).map(([family, palette]) => [
        family,
        THEME_SHADES.map((shade) => ({ id: `${family}-${shade}`, ...shadeOf(palette, shade) })),
    ]),
)

/** All the ready themes of the "Themes" modal. */
export const THEME_PRESETS: ThemePresetT[] = [...SINGLE_THEMES, ...Object.values(FAMILY_THEMES).flat()]

/** The settings with the colors of the theme (the rest of the settings is kept). */
export const applyThemePreset = (settings: SettingsT, preset: ThemePresetT): SettingsT => {
    const { layout } = preset;
    const part = { backgroundColor: [...layout.background], color: [...layout.text], marginsColor: [...layout.margins], opacity: layout.opacity };
    return {
        ...settings,
        header: { ...settings.header, ...part },
        footer: { ...settings.footer, ...part },
        sidebar: { ...settings.sidebar, ...part, hoverColor: layout.hover },
        body: { ...settings.body, backgroundColor: [...preset.body], opacity: 100 },
        cards: { ...settings.cards, backgroundColor: [...preset.cards.background], color: [...preset.cards.text], opacity: 100 },
        progressBar: { ...settings.progressBar, backgroundColor: [...preset.progressBar], opacity: 100 },
    };
};

/** The theme the settings currently match (null: custom colors). */
export const matchingPreset = (settings: SettingsT): ThemePresetT | null =>
    THEME_PRESETS.find((preset) => {
        const applied = applyThemePreset(settings, preset);
        return JSON.stringify([applied.header, applied.body.backgroundColor, applied.cards.backgroundColor, applied.cards.color]) ===
            JSON.stringify([settings.header, settings.body.backgroundColor, settings.cards.backgroundColor, settings.cards.color]);
    }) ?? null;
