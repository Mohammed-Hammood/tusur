"use client"
import type { CSSProperties, MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { type ArticleSettingsT } from "../hooks"
import { MARKDOWN_CONTENT_CLASSES, MarkdownRenderer } from "@/components/shared/markdown"
import { SelectionTranslator } from "@/components/shared/selection-translator"
import { toLanguageCode } from "@/components/shared/language-select"
import { Badge } from "@/components/shared/shadcn-ui"
import { DateTimeElement } from "@/components/shared/elements/datetime-element"
import { ArticleTypes, ImageTypes } from "@/shared/types";
import { useArticleCategoryName } from "../hooks"
import { fontFamilyStyle } from "@/shared/constants/fonts"
import { localeDirection } from "@/shared/lib/locale-direction"

type Props = {
    article: ArticleTypes
    settings: Pick<ArticleSettingsT, "fontSize" | "fontColor" | "backgroundColor" | "fontFamily" | "lineHeight" | "translator" | "translateTo">
    /** The target language picked in the translation of a selection is saved in the settings. */
    onSettingsChange: (patch: Partial<ArticleSettingsT>) => void
    onImageClick: (image: ImageTypes) => void
}

/**
 * Typography of the rendered markdown, all relative to `--article-font-size` (the reader's font-size setting).
 * - the global "* { font-size }" rule gives every element its own size: `[&_*]` makes them inherit instead,
 *   and headings / code then size themselves in `em`, so everything grows with the setting;
 * - the global "* { border: none }" rule hides <hr>, quotes and table borders: they are drawn explicitly.
 */
export const ARTICLE_MARKDOWN_CLASSES = MARKDOWN_CONTENT_CLASSES

/** The article itself: title, meta, cover image, markdown body and tags. */
export function ArticleView({ article, settings, onSettingsChange, onImageClick }: Props) {
    const { t, i18n } = useTranslation()
    const categoryName = useArticleCategoryName()
    const { fontSize, fontColor, backgroundColor, fontFamily, lineHeight, translator, translateTo } = settings
    // the text follows the article's own language (an English article stays left to right in the Arabic interface);
    // the labels (date, category, image source) follow the interface
    const dir = localeDirection(article.language)
    const uiDir = i18n.dir(i18n.language)
    // the selection is translated to the interface language unless the settings say another one
    const interfaceLanguage = toLanguageCode(i18n.language) ?? "en"
    const translateToLanguage = translateTo === "ui" ? interfaceLanguage : translateTo

    // Clicking an image inside the markdown opens the magnifier.
    const handleContentClick = (e: MouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement
        if (target.tagName !== "IMG") return
        const img = target as HTMLImageElement
        onImageClick({ cdn: img.src, source: img.dataset.source } as ImageTypes)
    }

    const style = {
        "--article-font-size": `${fontSize}px`,
        "--article-line-height": lineHeight,
        color: fontColor,
        backgroundColor,
        // the site font: nothing set, the article inherits the font of the global settings
        fontFamily: fontFamilyStyle(fontFamily),
    } as CSSProperties
    return (
        <article
            aria-label={article.title}
            lang={article.language}
            dir={dir}
            style={style}
            className="flex w-full flex-col gap-2.5 overflow-hidden rounded-lg border p-2.5 text-(length:--article-font-size) min-[901px]:p-4"
        >
            <h1 className="text-[length:inherit] font-bold">{article.title}</h1>

            <dl dir={uiDir} lang={i18n.language} className="flex flex-col gap-1 text-[length:inherit]">
                {article.timestamp && (
                    <div className="flex items-center gap-1.5">
                        <dt>{t("published_at")}:</dt>
                        <dd>
                            {/* the date first; a click switches to "3 days ago" and back */}
                            <DateTimeElement datetimeString={article.timestamp} initial="date" fontSize="inherit" />
                        </dd>
                    </div>
                )}
                {article.category && (
                    <div className="flex items-center gap-1.5">
                        <dt>{t("category")}:</dt>
                        <dd>{categoryName(article.category)}</dd>
                    </div>
                )}
            </dl>

            {article.image && (
                <figure className="flex flex-col items-center gap-1">
                    <img
                        src={article.image.cdn}
                        alt={article.image.title || article.title}
                        onClick={() => article.image && onImageClick(article.image)}
                        className="w-full cursor-zoom-in object-contain"
                    />
                    {article.image.source && (
                        <figcaption dir={uiDir} lang={i18n.language} className="text-[10px]">
                            <a target="_blank" rel="noopener noreferrer" href={article.image.source} className="hover:underline">
                                {t("image_source")}
                            </a>
                        </figcaption>
                    )}
                </figure>
            )}

            {article.content && (
                <SelectionTranslator
                    from={article.language}
                    to={translateToLanguage}
                    provider={translator}
                    onTargetChange={language => onSettingsChange({ translateTo: language === interfaceLanguage ? "ui" : language })}
                >
                    <div onClick={handleContentClick} className={ARTICLE_MARKDOWN_CLASSES}>
                        <MarkdownRenderer content={article.content} autoDirection={!article.language} />
                    </div>
                </SelectionTranslator>
            )}

            {article.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                    {article.tags.map(tag => (
                        <li key={tag.id}>
                            <Badge variant="outline" className="border-black/20 font-normal text-inherit">{tag.title}</Badge>
                        </li>
                    ))}
                </ul>
            )}
        </article>
    )
}
