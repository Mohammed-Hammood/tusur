/** Languages of the site that are written from right to left. */
export const RTL_LOCALES: readonly string[] = ["ar", "fa"];

/**
 * Text direction of content written in `language` (an article's own language, not the interface's).
 * Content without a language (saved before the field existed) lets the browser decide from its text.
 */
export const localeDirection = (language?: string | null): "rtl" | "ltr" | "auto" =>
    !language ? "auto" : RTL_LOCALES.includes(language) ? "rtl" : "ltr";
