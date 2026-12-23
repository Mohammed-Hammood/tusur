import type { QuoteTypes } from "@/shared/types";

/**
 * The author's name in `language` when they have one (an Arabic quote by John F. Kennedy shows "جون كينيدي"),
 * otherwise their main name.
 */
export function authorNameIn(author: QuoteTypes["author"] | null | undefined, language?: string): string {
    if (!author) return "";
    const translated = language ? author.translations?.find((item) => item.language === language)?.name : undefined;
    return translated || [author.first_name, author.last_name].filter(Boolean).join(" ").trim();
}
