/** Languages written from right to left (LingQ codes and standard tags). */
const RTL_LANGUAGES = new Set(["ar", "fa", "ur", "he", "iw", "ps", "sd", "ug", "ckb", "dv", "yi"])

/**
 * Direction of a text in the given language. The lesson text follows the LEARNED language, never the interface:
 * a Persian lesson is right-to-left on the English site, a Spanish lesson left-to-right on the Arabic site.
 */
export const textDirection = (lang: string): "rtl" | "ltr" =>
    RTL_LANGUAGES.has(lang.toLowerCase().split("-")[0]) ? "rtl" : "ltr"
