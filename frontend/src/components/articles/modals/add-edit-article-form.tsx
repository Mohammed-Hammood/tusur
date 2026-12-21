"use client";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { RiCloseLine } from "react-icons/ri";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useArticlesCache } from "@/components/articles/queries";
import { MarkdownRenderer } from "@/components/shared/markdown";
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell";
import { ImageSelectorModal } from "@/components/shared/modals/image-selector";
import { ImageInput } from "@/components/shared/image-input";
import {
    Badge,
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { saveArticle } from "../actions";
import { ArticleCategories } from "../constants";
import type { ArticleTypes, ImageTypes } from "@/shared/types";
import { ARTICLE_MARKDOWN_CLASSES } from "../article-view";
import { CategorySelect } from "../category-select"
import { localeDirection } from "@/shared/lib/locale-direction"
import i18nConfig from "@/shared/i18n/i18n-config"
import { ALL_LANGUAGES, LanguageSelect } from "@/components/shared/language-select"

const isLocale = (value: unknown): value is LocaleT => i18nConfig.locales.includes(value as LocaleT);

const LIMITS = { title: 300, summary: 1000, content: 40000 } as const;
// The form is inside the modal: the lists of the selects must open above it.
// Escape closes the list only, not the whole modal.
const SELECT_LIST = {
    className: "z-[200] max-h-72",
    onKeyUp: (e: KeyboardEvent): void => e.stopPropagation(),
};

// The messages are keys of articles.json; they are translated where they are shown.
const schema = z.object({
    title: z.string().trim().min(1, "article_error_title").max(LIMITS.title),
    summary: z.string().trim().min(1, "article_error_summary").max(LIMITS.summary),
    /** The markdown of the article (the backend renders `content_html` from it; that one is never sent). */
    content: z.string().trim().min(1, "article_error_content").max(LIMITS.content),
    // `: boolean` on purpose: TypeScript (5.5+) would infer a type guard from `!!image` and zod would then
    // drop `null` from the field's type - but a new article starts without a photo (the form still requires one)
    image: z.custom<ImageTypes | null>().refine((image): boolean => !!image, "article_error_image"),
    category: z.string().min(1, "article_error_category"),
    /** The language the article is written in: its direction and alignment follow it, not the interface. */
    language: z.enum(i18nConfig.locales as [LocaleT, ...LocaleT[]]),
    is_public: z.boolean(),
    tags: z.array(z.object({ id: z.number(), title: z.string() })),
});

type FormValues = z.infer<typeof schema>;

export type AddEditArticleFormPropsT = {
    onClose: () => void;
    /** Theme of the modal, passed on to the image picker. */
    theme?: ModalTheme;
    /** The article to edit. Without it the form creates a new article. */
    article?: ArticleTypes;
};

function FieldHeader({ label, htmlFor, count, max }: { label: string; htmlFor?: string; count?: number; max?: number }) {
    return (
        <div className="flex items-center justify-between">
            <Label htmlFor={htmlFor}>{label}</Label>
            {max !== undefined && (
                <span className="text-xs tabular-nums text-muted-foreground">
                    {count}/{max}
                </span>
            )}
        </div>
    );
}

function FieldError({ message }: { message?: string }) {
    const { t } = useTranslation("articles");
    return message ? (
        <p role="alert" className="text-xs text-destructive">
            {t(message)}
        </p>
    ) : null;
}

/** Add an article or edit an existing one. Validated with zod; the markdown can be previewed. Texts live in articles.json. */
export function AddEditArticleForm({ onClose, theme, article }: AddEditArticleFormPropsT): JSX.Element {
    const { t, i18n } = useTranslation("articles");
    const { invalidateArticles } = useArticlesCache();
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const [imageSelectorOpen, setImageSelectorOpen] = useState<boolean>(false);
    const [tagText, setTagText] = useState<string>("");

    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            title: article?.title ?? "",
            summary: article?.summary ?? "",
            content: article?.content ?? "",
            image: article?.image ?? null,
            // a new article starts without a category: the author has to choose one
            category: article?.category ?? "",
            // a new article is usually written in the language of the interface
            language: isLocale(article?.language) ? article.language : isLocale(i18n.language) ? i18n.language : i18nConfig.defaultLocale,
            is_public: article?.is_public ?? false,
            tags: article?.tags ?? [],
        },
    });

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["articles", "save"],
        mutationFn: (values: FormValues) =>
            saveArticle(
                {
                    id: article?.id ?? 0,
                    title: values.title,
                    summary: values.summary,
                    content: values.content,
                    image: values.image?.id,
                    category: values.category,
                    language: values.language,
                    is_public: values.is_public,
                    tags: values.tags,
                },
                token,
            ),
        retry: 0,
        onSuccess: (): void => {
            // all cached lists and the article page reload (the ones on screen right away)
            invalidateArticles();
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the article is being saved.
    useModalBusy(loading);

    const [title, summary, content, image, tags, category, language] = useWatch({ control, name: ["title", "summary", "content", "image", "tags", "category", "language"] });
    // the texts are typed in the article's language: their direction follows it
    const textDir = localeDirection(language);

    const categories: string[] = [...ArticleCategories];
    // Keep a legacy category selectable instead of silently changing it.
    if (category && !categories.includes(category)) categories.push(category);

    const onSubmit = (values: FormValues): void => {
        if (loading) return;
        mutate(values);
    };

    const addTag = (): void => {
        const text = tagText.trim().replace(/,$/, "").trim();
        setTagText("");
        if (!text || tags.some((item) => item.title.toLowerCase() === text.toLowerCase())) return;
        setValue("tags", [...tags, { id: Date.now(), title: text }], { shouldDirty: true });
    };

    const removeTag = (id: number): void =>
        setValue(
            "tags",
            tags.filter((item) => item.id !== id),
            { shouldDirty: true },
        );

    const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
        } else if (e.key === "Backspace" && !tagText && tags.length) {
            removeTag(tags[tags.length - 1].id);
        }
    };

    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 p-2">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="article-language">{t("article_language")}</Label>
                    <Controller
                        control={control}
                        name="language"
                        render={({ field }) => (
                            <LanguageSelect
                                id="article-language"
                                size="lg"
                                value={field.value}
                                onChange={(value) => value !== ALL_LANGUAGES && field.onChange(value)}
                            />
                        )}
                    />
                    <p className="text-xs text-muted-foreground">{t("article_language_hint")}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <FieldHeader label={t("article_title")} htmlFor="article-title" count={title.length} max={LIMITS.title} />
                    <Input
                        id="article-title"
                        dir={textDir}
                        lang={language}
                        maxLength={LIMITS.title}
                        autoComplete="off"
                        aria-invalid={!!errors.title}
                        {...register("title")}
                    />
                    <FieldError message={errors.title?.message} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <FieldHeader
                        label={t("article_summary")}
                        htmlFor="article-summary"
                        count={summary.length}
                        max={LIMITS.summary}
                    />
                    <Textarea
                        id="article-summary"
                        dir={textDir}
                        lang={language}
                        rows={3}
                        maxLength={LIMITS.summary}
                        aria-invalid={!!errors.summary}
                        {...register("summary")}
                    />
                    <FieldError message={errors.summary?.message} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <FieldHeader label={t("article_markdown")} htmlFor="article-content" count={content.length} max={LIMITS.content} />
                    <Tabs defaultValue="write">
                        <TabsList>
                            <TabsTrigger value="write">{t("article_write")}</TabsTrigger>
                            <TabsTrigger value="preview">{t("article_preview")}</TabsTrigger>
                        </TabsList>
                        <TabsContent value="write" className="mt-2">
                            <Textarea
                                id="article-content"
                                dir={textDir}
                                lang={language}
                                maxLength={LIMITS.content}
                                aria-invalid={!!errors.content}
                                className="min-h-[300px] font-mono text-[13px] leading-relaxed"
                                {...register("content")}
                            />
                        </TabsContent>
                        <TabsContent value="preview" className="mt-2">
                            <div
                                dir={textDir}
                                lang={language}
                                style={{ "--article-font-size": "15px" } as CSSProperties}
                                className={`min-h-[300px] rounded-md border bg-card p-3 text-card-foreground ${ARTICLE_MARKDOWN_CLASSES}`}
                            >
                                {content.trim() ? (
                                    <MarkdownRenderer content={content} autoDirection={false} />
                                ) : (
                                    <p className="text-muted-foreground">{t("article_nothing_to_preview")}</p>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                    <FieldError message={errors.content?.message} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <ImageInput
                        labelInnerText="article_photo"
                        required
                        image={image}
                        setImage={(selected) => setValue("image", selected, { shouldDirty: true, shouldValidate: true })}
                        setImageSelectorModal={setImageSelectorOpen}
                    />
                    <FieldError message={errors.image?.message} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="article-category">{t("article_category")}</Label>
                        <Controller
                            control={control}
                            name="category"
                            render={({ field }) => (
                                <CategorySelect id="article-category" value={field.value} onChange={field.onChange} categories={categories} />
                            )}
                        />
                        <FieldError message={errors.category?.message} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label>{t("article_visibility")}</Label>
                        <Controller
                            control={control}
                            name="is_public"
                            render={({ field }) => (
                                <Select
                                    value={field.value ? "public" : "private"}
                                    onValueChange={(v) => field.onChange(v === "public")}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent {...SELECT_LIST}>
                                        <SelectItem value="public">{t("article_public")}</SelectItem>
                                        <SelectItem value="private">{t("article_private")}</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="article-tag">{t("article_tags")}</Label>
                    {tags.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                                <li key={tag.id}>
                                    <Badge variant="secondary" className="gap-1 pe-1">
                                        {tag.title}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(tag.id)}
                                            aria-label={`${t("article_delete_tag")}: ${tag.title}`}
                                            className="rounded-full p-0.5 hover:bg-black/10"
                                        >
                                            <RiCloseLine aria-hidden />
                                        </button>
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Input
                        id="article-tag"
                        value={tagText}
                        placeholder={t("article_tag_title")}
                        autoComplete="off"
                        onChange={(e) => setTagText(e.target.value)}
                        onKeyDown={onTagKeyDown}
                        onBlur={addTag}
                    />
                    <p className="text-xs text-muted-foreground">{t("article_tag_hint")}</p>
                </div>

                <div className="flex flex-wrap gap-2 border-t pt-3">
                    <Button type="submit" disabled={loading}>
                        {t("article_save")}
                    </Button>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        {t("article_cancel")}
                    </Button>
                </div>
            </form>
            <ImageSelectorModal
                open={imageSelectorOpen}
                onClose={() => setImageSelectorOpen(false)}
                image={image}
                setImage={(selected: ImageTypes) =>
                    setValue("image", selected, { shouldDirty: true, shouldValidate: true })
                }
                theme={theme}
            />
        </>
    );
}
