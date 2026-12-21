import { VisitorDefaultData } from "@/shared/constants/visitor-initial-data";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Value of the `settings` cookie -> complete settings.
 * Missing or broken parts fall back to the defaults, so the result is always safe to render.
 * Used on the server (to render the first paint) and passed to the client store as its initial state.
 */
export function parseSettingsCookie(raw?: string | null): SettingsT {
    const defaults = VisitorDefaultData.settings as SettingsT;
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
