import { DEFAULT_SETTINGS } from "@/shared/constants/settings";

const COOKIE_NAME = "settings";
/** About a year. */
const MAX_AGE_SECONDS = 360 * 24 * 60 * 60;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Value of the `settings` cookie -> complete settings.
 * Missing or broken parts fall back to the defaults, so the result is always safe to render.
 * Used on the server (to render the first paint) and passed to the client store as its initial state.
 */
export function parseSettingsCookie(raw?: string | null): SettingsT {
    const defaults = DEFAULT_SETTINGS;
    if (!raw) return defaults;

    try {
        const saved: unknown = JSON.parse(raw);
        if (!isPlainObject(saved)) return defaults;

        const merged: Record<string, unknown> = {};
        for (const key of Object.keys(defaults) as (keyof SettingsT)[]) {
            const fallback = defaults[key] as unknown;
            const value = saved[key];
            merged[key] = isPlainObject(fallback) && isPlainObject(value) ? { ...fallback, ...value } : fallback;
        }
        return merged as SettingsT;
    } catch {
        return defaults;
    }
}

/**
 * Saves the settings on this device. The cookie is their only copy: the server reads it to render
 * the first paint with them (see parseSettingsCookie).
 */
export function saveSettingsCookie(settings: SettingsT): void {
    if (typeof document === "undefined") return;
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(settings))}; max-age=${MAX_AGE_SECONDS}; path=/; SameSite=Lax`;
}
