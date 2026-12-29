"use client";

import { useSettingsStore } from "@/shared/store";

/** The interface font of the device (globals.css adds Noto Sans Arabic for the Arabic / Persian letters). */
const DEFAULT_BODY_FONT_FAMILY = "system-ui";
const bodyFont = (font: string | undefined): string => font?.trim() || DEFAULT_BODY_FONT_FAMILY;

/** Settings come from a cookie, so keep anything that could close the rule or the <style> tag out. */
const safe = (value: string | number): string => String(value).replace(/[<>{};\\]/g, "");

const rgba = (color: number[]): string => `rgba(${color.map(Number).join(",")})`;

/** The opacity (0-100) fades only the fill: it is multiplied into the alpha of the color, so card text stays sharp. */
const rgbaWithOpacity = (color: number[], opacity: number): string => {
    const [r, g, b, a = 1] = color.map(Number);
    return `rgba(${r},${g},${b},${Math.round(a * (opacity / 100) * 1000) / 1000})`;
};

const getMobileMainPadding = ({ isVisible, direction }: SettingsT["sidebar"]): string => {
    if (!isVisible) return "15px";
    return direction === "left" ? "15px 15px 15px 36px" : "15px 36px 15px 15px";
};

/**
 * Writes the user-configurable colors/opacities (settings store) as CSS variables on :root.
 * The static rules that read them live in styles/globals.css.
 */
export function ThemeVariables() {
    const { body, header, sidebar, footer, cards } = useSettingsStore((s) => s.settings);

    const variables: Record<string, string> = {
        "--body-font-family": bodyFont(body.fontFamily),
        "--body-bg": rgba(body.backgroundColor),
        "--main-padding-mobile": getMobileMainPadding(sidebar),

        "--header-bg": rgba(header.backgroundColor),
        "--header-color": rgba(header.color),
        "--header-opacity": String(header.opacity / 100),
        "--header-margins": rgba(header.marginsColor),

        "--sidebar-bg": rgba(sidebar.backgroundColor),
        "--sidebar-color": rgba(sidebar.color),
        "--sidebar-opacity": String(sidebar.opacity / 100),
        "--sidebar-margins": rgba(sidebar.marginsColor),
        "--sidebar-hover": sidebar.hoverColor,

        "--footer-bg": rgba(footer.backgroundColor),
        "--footer-color": rgba(footer.color),
        "--footer-opacity": String(footer.opacity / 100),
        "--footer-margins": rgba(footer.marginsColor),

        "--cards-bg": rgbaWithOpacity(cards.backgroundColor, cards.opacity),
        // text of the cards (`text-card-foreground`); settings saved before it existed have no color: theme fallback
        ...(Array.isArray(cards.color) ? { "--cards-color": rgba(cards.color) } : {}),
    };

    const css = `:root{${Object.entries(variables)
        .map(([name, value]) => `${name}:${safe(value)}`)
        .join(";")}}`;

    return <style dangerouslySetInnerHTML={{ __html: css }} />;
}