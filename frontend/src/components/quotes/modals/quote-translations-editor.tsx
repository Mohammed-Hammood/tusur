"use client";
import { useTranslation } from "react-i18next";
import { RiAddLine, RiDeleteBinLine } from "react-icons/ri";
import { Button, Input, Label, Textarea } from "@/components/shared/shadcn-ui";
import {
    ALL_LANGUAGES,
    CONTENT_LANGUAGES,
    LanguageSelect,
    languageDir,
    type ContentLanguageT,
} from "@/components/shared/language-select";
import type { QuoteTranslationT } from "@/shared/types";

type Props = {
    /** The language the quote is written in: no translation can be in it. */
    quoteLanguage: ContentLanguageT;
    translations: QuoteTranslationT[];
    setTranslations: (translations: QuoteTranslationT[]) => void;
    disabled?: boolean;
};

/**
 * The translations of a quote (optional): a language, the text and an optional description each.
 * Each language at most once, never the quote's own one. Texts live in quotes.json.
 */
export function QuoteTranslationsEditor({ quoteLanguage, translations, setTranslations, disabled }: Props) {
    const { t } = useTranslation("quotes");
    const used = new Set<string>([quoteLanguage, ...translations.map((item) => item.language)]);
    const free = CONTENT_LANGUAGES.filter((code) => !used.has(code));

    const change = (index: number, patch: Partial<QuoteTranslationT>) =>
        setTranslations(translations.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    const remove = (index: number) => setTranslations(translations.filter((_, i) => i !== index));
    const add = () => free[0] && setTranslations([...translations, { language: free[0], text: "", description: "" }]);

    return (
        <fieldset className="flex flex-col gap-3 rounded-md border p-3" disabled={disabled}>
            <legend className="px-1 text-sm font-medium">{t("quote_translations")}</legend>
            <p className="text-xs text-muted-foreground">{t("quote_translations_hint")}</p>

            {translations.map((item, index) => {
                // its own language, and the ones no other translation uses
                const choices = CONTENT_LANGUAGES.filter((code) => code === item.language || !used.has(code));
                const id = `quote-translation-${index}`;
                return (
                    <div key={index} className="flex flex-col gap-2 rounded-md bg-muted/40 p-2">
                        <div className="flex items-end gap-2">
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                <Label htmlFor={`${id}-language`}>{t("quote_translation_language")}</Label>
                                <LanguageSelect
                                    id={`${id}-language`}
                                    languages={choices}
                                    value={item.language as ContentLanguageT}
                                    onChange={(value) => value !== ALL_LANGUAGES && change(index, { language: value })}
                                />
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => remove(index)}
                                title={t("quote_translation_remove")}
                                aria-label={t("quote_translation_remove")}
                            >
                                <RiDeleteBinLine aria-hidden />
                            </Button>
                        </div>
                        <Label htmlFor={`${id}-text`} className="sr-only">{t("quote_text")}</Label>
                        <Textarea
                            id={`${id}-text`}
                            value={item.text}
                            rows={3}
                            dir={languageDir(item.language)}
                            lang={item.language}
                            placeholder={t("quote_text")}
                            onChange={(e) => change(index, { text: e.target.value })}
                        />
                        <Label htmlFor={`${id}-description`} className="sr-only">{t("quote_description")}</Label>
                        <Input
                            id={`${id}-description`}
                            value={item.description}
                            dir={languageDir(item.language)}
                            lang={item.language}
                            placeholder={t("quote_translation_description")}
                            onChange={(e) => change(index, { description: e.target.value })}
                        />
                    </div>
                );
            })}

            <Button type="button" variant="outline" className="gap-2 self-start" onClick={add} disabled={free.length === 0}>
                <RiAddLine aria-hidden /> {t("quote_translation_add")}
            </Button>
        </fieldset>
    );
}
