import type { i18n as I18n } from "i18next";

/**
 * Bridge to the main app's i18n instance for code that runs outside React
 * (player store, downloads, reciter names). The language is the URL locale,
 * owned by the main app; <QuranShell> registers the active instance here.
 */
let instance: I18n | null = null;

export function registerQuranI18n(i18n: I18n) {
  instance = i18n;
}

/** Translate a `quran` namespace key. Falls back to `defaultValue`/the key before registration. */
export function qt(key: string, options?: Record<string, unknown>): string {
  return instance
    ? (instance.t(key, { ns: "quran", ...options }) as string)
    : ((options?.defaultValue as string | undefined) ?? key);
}

export function qLang(): string {
  return instance?.language ?? "en";
}

/** Languages the Quran UI text is translated into (same as the main app's locales). */
export type UiLanguage = "en" | "ru" | "fa" | "ar" | "es";
