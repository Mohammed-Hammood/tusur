"use client"
import type { CSSProperties, MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import { type ArticleSettingsT } from "../hooks"
import { MarkdownRenderer } from "@/components/shared/markdown"
import { Badge } from "@/components/shared/shadcn-ui"
import { getFormatedDateTime } from "@/shared/lib";
import { ArticleTypes, ImageTypes } from "@/shared/types";
import { useArticleCategoryName } from "../hooks"
import { fontFamilyStyle } from "@/shared/constants/fonts"
import { localeDirection } from "@/shared/lib/locale-direction"

type Props = {
    article: ArticleTypes
    settings: Pick<ArticleSettingsT, "fontSize" | "fontColor" | "backgroundColor" | "fontFamily" | "lineHeight">
    onImageClick: (image: ImageTypes) => void
}

/**
 * Typography of the rendered markdown, all relative to `--article-font-size` (the reader's font-size setting).
 * - the global "* { font-size }" rule gives every element its own size: `[&_*]` makes them inherit instead,
 *   and headings / code then size themselves in `em`, so everything grows with the setting;
 * - the global "* { border: none }" rule hides <hr>, quotes and table borders: they are drawn explicitly.
 */
export const ARTICLE_MARKDOWN_CLASSES = [
    "text-[length:var(--article-font-size)] max-[900px]:text-[length:calc(var(--article-font-size)_-_2px)]",
    "[&_*]:[font-size:inherit] leading-[var(--article-line-height,1.75)] break-words",
    "[&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:![font-size:1.75em]",
    "[&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:![font-size:1.5em]",
    "[&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:![font-size:1.3em]",
    "[&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-semibold [&_h4]:![font-size:1.15em] [&_h5]:font-semibold [&_h6]:font-semibold",
    "[&>div>*:first-child]:mt-0",
    "[&_p]:my-3 [&_strong]:font-bold [&_em]:italic",
    "[&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:opacity-80",
    "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:my-1 [&_li>ul]:my-1 [&_li>ol]:my-1",
    "[&_blockquote]:my-4 [&_blockquote]:rounded-e-md [&_blockquote]:border-0 [&_blockquote]:border-s-4 [&_blockquote]:border-solid [&_blockquote]:[border-color:color-mix(in_srgb,currentColor_30%,transparent)] [&_blockquote]:bg-black/5 [&_blockquote]:py-1 [&_blockquote]:pe-3 [&_blockquote]:ps-4 [&_blockquote]:italic",
    "[&_img]:mx-auto [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:cursor-zoom-in [&_img]:rounded-md",
    // a thin line in the text color (the reset removed its border)
    "[&_hr]:my-6 [&_hr]:h-px [&_hr]:border-0 [&_hr]:bg-current [&_hr]:opacity-20",
    "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-black/10 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:![font-size:0.88em]",
    // GitHub markdown (remark-gfm): task lists and strikethrough
    "[&_.contains-task-list]:list-none [&_.contains-task-list]:ps-1 [&_input[type=checkbox]]:me-2 [&_input[type=checkbox]]:align-middle [&_del]:line-through",
    "[&_table]:my-4 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse",
    "[&_th]:border [&_th]:border-solid [&_th]:[border-color:color-mix(in_srgb,currentColor_20%,transparent)] [&_th]:bg-black/5 [&_th]:px-2 [&_th]:py-1 [&_td]:border [&_td]:border-solid [&_td]:[border-color:color-mix(in_srgb,currentColor_20%,transparent)] [&_td]:px-2 [&_td]:py-1",
].join(" ")

/** The article itself: title, meta, cover image, markdown body and tags. */
export function ArticleView({ article, settings, onImageClick }: Props) {
    const { t, i18n } = useTranslation()
    const categoryName = useArticleCategoryName()
    const { fontSize, fontColor, backgroundColor, fontFamily, lineHeight } = settings
    // the text follows the article's own language (an English article stays left to right in the Arabic interface);
    // the labels (date, category, image source) follow the interface
    const dir = localeDirection(article.language)
    const uiDir = i18n.dir(i18n.language)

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
            className="flex w-full flex-col gap-2.5 overflow-hidden rounded-lg border p-2.5 text-[length:var(--article-font-size)] min-[901px]:p-4"
        >
            <h1 className="text-[length:inherit] font-bold">{article.title}</h1>

            <dl dir={uiDir} lang={i18n.language} className="flex flex-col gap-1 text-[length:inherit]">
                {article.timestamp && (
                    <div className="flex items-center gap-1.5">
                        <dt>{t("published_at")}:</dt>
                        <dd>
                            <time dateTime={article.timestamp}>{getFormatedDateTime(article.timestamp)}</time>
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                <div onClick={handleContentClick} className={ARTICLE_MARKDOWN_CLASSES}>
                    <MarkdownRenderer content={article.content} autoDirection={!article.language} />
                </div>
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
