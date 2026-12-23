"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { authorNameIn } from "@/shared/lib/author-name"
import {
    RiCheckLine,
    RiEditLine,
    RiFileCopyLine,
    RiImageLine,
    RiTranslate2,
    RiPushpin2Fill,
    RiPushpin2Line,
    RiShareLine,
    RiThumbUpFill,
    RiThumbUpLine,
} from "react-icons/ri"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import { ShareImageModal } from "@/components/shared/modals"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { localizedPath } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { Button, Card, CardContent, CardFooter, Skeleton } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib";
import type { QuoteTypes } from "@/shared/types";
import { categoryKey } from "@/shared/lib/category-key"
import { LanguageSelect, languageDir, languageLabelKey, toLanguageCode, type ContentLanguageT } from "@/components/shared/language-select"
import { useQuotesSettingsStore } from "../store"
import { QuoteTranslation } from "./quote-translation-ui"

type Props = {
    quote: QuoteTypes
    /** The language to show the quote in when it has a translation in it (a code: the filtered or the site's language). */
    preferredLanguage?: string
    liked: boolean
    /** Id of the quote pinned on the profile; leave undefined when the visitor is not signed in. */
    pinnedId?: number
    isSignedIn: boolean
    isAdmin: boolean
    onLike: (quote: QuoteTypes) => void
    onPin: (quote: QuoteTypes) => void
    onShare: (quote: QuoteTypes) => void
    onEdit: (quote: QuoteTypes) => void
    /** Shows only the quotes of this author. */
    onAuthorClick: (author: { id: number; name: string }) => void
    onCategoryClick: (category: string) => void
    onImageClick: (image: NonNullable<QuoteTypes["image"]>) => void
}

/** One quote: text, optional image and description, author / category links and the action buttons. */
export function QuoteCard({
    quote, preferredLanguage, liked, pinnedId, isSignedIn, isAdmin,
    onLike, onPin, onShare, onEdit, onAuthorClick, onCategoryClick, onImageClick,
}: Props) {
    const { t, i18n } = useTranslation()
    const pinned = pinnedId === quote.id
    const [isImageOpen, setImageOpen] = useState(false)
    // the translation in the preferred language, when the quote was written in another one
    const translation = preferredLanguage && preferredLanguage !== quote.language
        ? quote.translations?.find(item => item.language === preferredLanguage)
        : undefined
    const [showOriginal, setShowOriginal] = useState(false)
    const shown = translation && !showOriginal
        ? translation
        : { language: quote.language, text: quote.quote, description: quote.description ?? "" }
    const dir = languageDir(shown.language)
    const originalCode = toLanguageCode(quote.language)
    const originalName = originalCode ? t(languageLabelKey(originalCode), { ns: "common" }) : quote.language
    // the author's name in the language of the text shown (the quote's own, or its translation)
    const authorName = authorNameIn(quote.author, shown.language)

    // the language picked in the card's select: the quote's own language means "no translation"
    const ownLanguage: ContentLanguageT = originalCode ?? "en"
    const [targetLanguage, setTargetLanguage] = useState<ContentLanguageT>(ownLanguage)
    const translator = useQuotesSettingsStore(state => state.settings.translator)
    // nothing to translate when the picked language is the quote's own, or the one the card already shows
    const showTranslation = targetLanguage !== ownLanguage && targetLanguage !== toLanguageCode(shown.language)
    const savedTranslation = quote.translations?.find(item => item.language === targetLanguage)

    // Copy: the text on screen (the quote or its translation), the author and the description
    const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle")
    useEffect(() => {
        if (copyState === "idle") return
        const timer = setTimeout(() => setCopyState("idle"), 2000)
        return () => clearTimeout(timer)
    }, [copyState])
    const copyQuote = async (): Promise<void> => {
        const parts = [shown.text, authorName && `— ${authorName}`, shown.description].filter(Boolean)
        try {
            await navigator.clipboard.writeText(parts.join("\n\n"))
            setCopyState("copied")
        } catch {
            setCopyState("failed")
        }
    }
    /** The shared image: the text shown on the card (the quote or its translation), its description and its author. */
    const imageContent = (): ShareImageContentT => ({
        brand: `${t("page_title")} · ${t("site_title", { ns: "common" })}`,
        main: { text: shown.text, language: shown.language },
        secondary: shown.description ? { text: shown.description, language: shown.language } : undefined,
        interfaceRtl: i18n.dir() === "rtl",
        source: authorName ? `— ${authorName}` : "",
        sourceLanguage: shown.language,
        // quotes have no page of their own: the quotes app
        link: `${window.location.host}${localizedPath(i18n.language, AppRoutes.quotes)}`,
    })

    const copyLabel = t(copyState === "copied" ? "quote_copied" : copyState === "failed" ? "quote_copy_failed" : "quote_copy")

    return (
        <Card className="flex flex-col bg-card text-card-foreground">
            <CardContent className="flex flex-col gap-3 p-4 pb-2">
                <blockquote dir={dir} lang={shown.language} className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed">
                    {shown.text}
                </blockquote>

                {translation && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <RiTranslate2 aria-hidden />
                            {showOriginal ? t("quote_original") : t("quote_translated_from", { language: originalName })}
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowOriginal(value => !value)}
                            aria-pressed={showOriginal}
                            className="rounded-full bg-muted px-2 py-0.5 text-foreground hover:bg-muted/70"
                        >
                            {t(showOriginal ? "quote_show_translation" : "quote_show_original")}
                        </button>
                    </div>
                )}

                {quote.image && (
                    <button
                        type="button"
                        onClick={() => onImageClick(quote.image!)}
                        className="flex max-h-[500px] w-full cursor-zoom-in justify-center overflow-hidden rounded-md"
                        aria-label={t("open_image")}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={quote.image.cdn} alt="" loading="lazy" className="max-h-[500px] w-full object-contain" />
                    </button>
                )}

                {shown.description && (
                    <div className="flex flex-col gap-0.5 rounded-md bg-muted/60 p-2 text-sm">
                        <span className="text-xs text-muted-foreground">{t("description")}</span>
                        <p dir={dir} lang={shown.language} className="whitespace-pre-wrap wrap-break-word">{shown.description}</p>
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                    {authorName && <span className="flex items-center gap-1.5">
                        <span className="text-muted-foreground">{t("author")}:</span>
                        <button
                            type="button"
                            onClick={() => onAuthorClick({ id: quote.author.id, name: authorName })}
                            title={t("filter_by_author")}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-xs hover:bg-muted text-foreground"
                        >
                            {authorName}
                        </button>
                    </span>}
                    <span className="flex items-center gap-1.5">
                        <span className="text-muted-foreground">{t("category")}:</span>
                        <button
                            type="button"
                            onClick={() => onCategoryClick(quote.category)}
                            title={t("filter_by_category")}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-xs hover:bg-muted text-foreground"
                        >
                            {t(categoryKey(quote.category), { ns: "common", defaultValue: quote.category.replaceAll("_", " ") })}
                        </button>
                    </span>
                </div>
            </CardContent>

            <CardFooter className="flex flex-wrap items-center gap-1 px-2 pb-2">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn("gap-1.5 px-2", liked && "text-blue-600")}
                    aria-pressed={liked}
                    onClick={() => onLike(quote)}
                    title={t(liked ? "unlike" : "like")}
                >
                    {liked ? <RiThumbUpFill aria-hidden /> : <RiThumbUpLine aria-hidden />}
                    <span className="sr-only">{t(liked ? "unlike" : "like")}</span>
                    {/* the likes of all the users (new API) */}
                    {(quote.likes_count ?? 0) > 0 && <span className="text-xs tabular-nums">{quote.likes_count}</span>}
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    onClick={() => onShare(quote)}
                    title={t("share")}
                    aria-label={t("share")}
                >
                    <RiShareLine aria-hidden />
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn("px-2", copyState === "copied" && "text-green-600", copyState === "failed" && "text-destructive")}
                    onClick={copyQuote}
                    title={copyLabel}
                    aria-label={copyLabel}
                >
                    {copyState === "copied" ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                    <span className="sr-only" aria-live="polite">{copyState === "idle" ? "" : copyLabel}</span>
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="px-2"
                    onClick={() => setImageOpen(true)}
                    title={t("share_image", { ns: "common" })}
                    aria-label={t("share_image", { ns: "common" })}
                >
                    <RiImageLine aria-hidden />
                </Button>

                <FavoritesToggler
                    objectId={quote.id}
                    title={quote.quote}
                    image={quote.image?.cdn || ""}
                    type="Quote"
                    slug=""
                />

                {isAdmin && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="px-2"
                        onClick={() => onEdit(quote)}
                        title={t("edit")}
                        aria-label={t("edit")}
                    >
                        <RiEditLine aria-hidden />
                    </Button>
                )}

                <div className="w-40 shrink-0">
                    <LanguageSelect
                        value={targetLanguage}
                        onChange={language => setTargetLanguage(language as ContentLanguageT)}
                        className="h-8 text-xs"
                        aria-label={t("quote_translate_to")}
                    />
                </div>

                {isSignedIn && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={cn("ms-auto gap-1.5 px-2 text-xs", pinned && "text-primary")}
                        aria-pressed={pinned}
                        onClick={() => onPin(quote)}
                        title={t(pinned ? "unpin_from_profile" : "pin_to_profile")}
                    >
                        {pinned ? <RiPushpin2Fill aria-hidden /> : <RiPushpin2Line aria-hidden />}
                        <span>{t(pinned ? "pinned_quote" : "quote_not_pinned")}</span>
                    </Button>
                )}
            </CardFooter>

            {isImageOpen && (
                <ShareImageModal
                    open
                    onClose={() => setImageOpen(false)}
                    content={imageContent()}
                    shareTitle={authorName || t("page_title")}
                    fileName={`quote-${quote.id}`}
                    url={`${window.location.origin}${localizedPath(i18n.language, AppRoutes.quotes)}`}
                />
            )}

            {showTranslation && (
                <QuoteTranslation
                    text={quote.quote}
                    description={quote.description}
                    from={ownLanguage}
                    to={targetLanguage}
                    provider={translator}
                    saved={savedTranslation}
                    quoteToCopy={isAdmin ? quote : undefined}
                />
            )}
        </Card>
    )
}

/** Placeholder with the layout of <QuoteCard/>, shown while quotes load. */
export function QuotesListSkeleton({ count = 4 }: { count?: number }) {
    const { t } = useTranslation()
    return (
        <div role="status" aria-busy="true" aria-live="polite" className="flex flex-col gap-3">
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: count }, (_, i) => (
                <Card key={i} className="flex flex-col gap-3 bg-card p-4 text-card-foreground" aria-hidden>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-11/12" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex gap-2 pt-2">
                        <Skeleton className="h-5 w-24 rounded-full" />
                        <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                </Card>
            ))}
        </div>
    )
}
