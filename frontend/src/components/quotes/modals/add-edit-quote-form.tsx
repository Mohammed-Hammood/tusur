"use client";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RiCloseLine } from "react-icons/ri";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell";
import { ImageSelectorModal } from "@/components/shared/modals/image-selector";
import { ImageInput } from "@/components/shared/image-input";
import {
    Alert,
    AlertDescription,
    Badge,
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { QuoteCategories } from "../constants";
import type { ImageTypes, QuoteTranslationT, QuoteTypes } from "@/shared/types";
import { saveQuote, type SaveQuoteInput } from "../actions";
import { QuoteTranslationsEditor } from "./quote-translations-editor";
import { categoryKey } from "@/shared/lib/category-key"
import { ALL_LANGUAGES, LanguageSelect, toLanguageCode, type ContentLanguageT } from "@/components/shared/language-select"

export type AddEditQuoteFormPropsT = {
    onClose: () => void;
    /** Theme of the modal, passed on to the image picker. */
    theme?: ModalTheme;
    /** The quote to edit. Without it the form creates a new quote. */
    quote?: QuoteTypes;
};
interface TagTypes {
    id: number;
    title: string;
}

const CATEGORIES: readonly string[] = QuoteCategories;
// The form is inside the modal: the lists of the selects must open above it.
const SELECT_TRIGGER = "h-11 w-full text-base outline-solid outline-1 outline-silver";
const SELECT_LIST = "z-200 max-h-72";


/** Admin form: add a quote or edit an existing one. Texts live in quotes.json. */
export function AddEditQuoteForm({ onClose, theme, quote: editedQuote }: AddEditQuoteFormPropsT): JSX.Element {
    const { t } = useTranslation("quotes");
    const queryClient = useQueryClient();
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const [error, setError] = useState<string | null>(null);
    const [quote, setQuote] = useState<string>(editedQuote?.quote ?? "");
    // the whole name: the API keeps the author as one name ("Ibn Sina")
    const [author, setAuthorName] = useState<string>(
        [editedQuote?.author.first_name, editedQuote?.author.last_name].filter(Boolean).join(" ")
    );
    const [description, setDescription] = useState<string>(editedQuote?.description ?? "");
    const [image, setImage] = useState<ImageTypes | null>(editedQuote?.image ?? null);
    // a code ("en"); older quotes may still carry a name ("english")
    const [language, setLanguageState] = useState<ContentLanguageT>(toLanguageCode(editedQuote?.language) ?? "en");
    const [translations, setTranslations] = useState<QuoteTranslationT[]>(editedQuote?.translations ?? []);
    // the quote moves to a language it had a translation in: that translation goes (it would be the quote itself)
    const setLanguage = (value: ContentLanguageT) => {
        setLanguageState(value);
        setTranslations((items) => items.filter((item) => item.language !== value));
    };
    const [imageSelectorModal, setImageSelectorModal] = useState<boolean>(false);
    const [category, setCategory] = useState<string>(editedQuote?.category ?? "other");
    const [tags, setTags] = useState<TagTypes[]>(editedQuote?.tags ?? []);
    const [tagText, setTagText] = useState<string>("");
    const [isPublic, setIsPublic] = useState<boolean>(editedQuote ? editedQuote.is_public : true);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["quotes", "save"],
        mutationFn: (input: SaveQuoteInput) => saveQuote(input, token),
        retry: 0,
        onSuccess: (): void => {
            // the page reads its list from react-query: reload it so the change shows up
            queryClient.invalidateQueries({
                predicate: ({ queryKey }) => typeof queryKey[0] === "string" && /\/quotes(\/|\?|$)/.test(queryKey[0]),
            });
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the quote is being saved.
    useModalBusy(loading)

    const addTag = () => {
        const title = tagText.trim();
        if (title && !tags.some(tag => tag.title.toLowerCase() === title.toLowerCase())) {
            setTags([...tags, { id: new Date().getTime(), title }]);
        }
        setTagText("");
    }
    const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
        } else if (e.key === "Backspace" && !tagText && tags.length > 0) {
            setTags(tags.slice(0, -1));
        }
    }

    const handleSubmit = (e: FormEvent): void => {
        e.preventDefault();
        if (loading) return;
        if (author.trim().length === 0) return setError(t("quote_error_author"));
        if (quote.trim().length === 0) return setError(t("quote_error_quote"));
        if (translations.some(item => !item.text.trim())) return setError(t("quote_error_translation"));
        setError(null);
        mutate({
            author: author.trim(),
            image: image ? image.id : null,
            is_public: isPublic,
            description: description.trim(),
            quote: quote.trim(),
            category,
            language,
            translations: translations.map(item => ({ ...item, text: item.text.trim(), description: item.description.trim() })),
            tags,
            id: editedQuote ? editedQuote.id : 0,
        });
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
                {error && (
                    <Alert variant="destructive" role="alert">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="quote-author">{t("quote_author")}</Label>
                    <Input
                        id="quote-author"
                        value={author}
                        required
                        maxLength={300}
                        placeholder={t("quote_author_placeholder")}
                        onChange={e => setAuthorName(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="quote-text">{t("quote_text")}</Label>
                    <Textarea
                        id="quote-text"
                        value={quote}
                        required
                        rows={4}
                        placeholder={t("quote_text")}
                        onChange={e => setQuote(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="quote-description">{t("quote_description")}</Label>
                    <Textarea
                        id="quote-description"
                        value={description}
                        rows={3}
                        placeholder={t("quote_description")}
                        onChange={e => setDescription(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <ImageInput
                        labelInnerText="quote_image"
                        image={image}
                        setImage={setImage}
                        setImageSelectorModal={setImageSelectorModal}
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="quote-category">{t("quote_category")}</Label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger id="quote-category" className={SELECT_TRIGGER}><SelectValue /></SelectTrigger>
                            <SelectContent className={SELECT_LIST}>
                                {CATEGORIES.map(item => (
                                    <SelectItem key={item} value={item} className="py-2 text-base">{t(categoryKey(item), { ns: "common" })}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="quote-language">{t("quote_language")}</Label>
                        <LanguageSelect
                            id="quote-language"
                            size="lg"
                            className={SELECT_TRIGGER}
                            value={language}
                            onChange={(value) => value !== ALL_LANGUAGES && setLanguage(value)}
                        />
                    </div>
                </div>

                <QuoteTranslationsEditor
                    quoteLanguage={language}
                    translations={translations}
                    setTranslations={setTranslations}
                    disabled={loading}
                />

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="quote-tags">{t("quote_tags")}</Label>
                    {tags.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5">
                            {tags.map(tag => (
                                <li key={tag.id}>
                                    <Badge variant="secondary" className="gap-1 pe-1">
                                        {tag.title}
                                        <button
                                            type="button"
                                            onClick={() => setTags(tags.filter(item => item.id !== tag.id))}
                                            title={t("quote_tag_remove")}
                                            aria-label={`${t("quote_tag_remove")}: ${tag.title}`}
                                            className="rounded-full p-0.5 hover:bg-background/60"
                                        >
                                            <RiCloseLine aria-hidden />
                                        </button>
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Input
                        id="quote-tags"
                        value={tagText}
                        placeholder={t("quote_tags_placeholder")}
                        onChange={e => setTagText(e.target.value)}
                        onKeyDown={onTagKeyDown}
                        onBlur={addTag}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label>{t("quote_publication")}</Label>
                    <div role="radiogroup" aria-label={t("quote_publication")} className="grid grid-cols-2 gap-2">
                        {([true, false] as const).map(value => (
                            <Button
                                key={String(value)}
                                type="button"
                                role="radio"
                                aria-checked={isPublic === value}
                                variant={isPublic === value ? "default" : "outline"}
                                onClick={() => setIsPublic(value)}
                            >
                                {t(value ? "quote_publication_public" : "quote_publication_private")}
                            </Button>
                        ))}
                    </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                    {t("quote_save")}
                </Button>
            </form>
            <ImageSelectorModal
                open={imageSelectorModal}
                onClose={() => setImageSelectorModal(false)}
                image={image}
                setImage={setImage}
                theme={theme}
            />
        </>
    )
}
