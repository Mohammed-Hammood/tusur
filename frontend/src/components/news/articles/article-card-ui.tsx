"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiImageLine } from "react-icons/ri"
import { ShareImageModal } from "@/components/shared/modals"
import { Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { formatDate, timeAgo } from "@/shared/lib/datetime"
import { localeDirection } from "@/shared/lib/locale-direction"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { SourceIcon } from "../source-icon"
import type { NewsArticleT } from "../types"

type ArticleCardProps = {
    article: NewsArticleT
    /** The lead story: a large picture above the text. */
    featured?: boolean
    read: boolean
    onOpen: (article: NewsArticleT) => void
}

function ArticleImage({ src, featured }: { src: string; featured: boolean }) {
    const [failed, setFailed] = useState(false)
    if (!src || failed) return null
    return (
        // the feeds come from many hosts, so the pictures are plain images, not next/image
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={cn("rounded-md bg-muted object-cover", featured ? "aspect-video w-full" : "h-24 w-32 shrink-0 sm:h-28 sm:w-40")}
        />
    )
}

/** "techcrunch.com" from "https://www.techcrunch.com/2026/...". */
const hostOf = (url: string) => {
    try {
        return new URL(url).host.replace(/^www\./, "")
    } catch {
        return ""
    }
}

/** One article. Its text follows the direction of the news language, not the site language. */
export function ArticleCard({ article, featured = false, read, onOpen }: ArticleCardProps) {
    const { t, i18n } = useTranslation("news")
    const [isImageOpen, setImageOpen] = useState(false)
    const when = article.publishedAt ? timeAgo(article.publishedAt, article.language) : ""

    /** The shared image: the title, the summary under it, then the publisher, the date and its site (the article is theirs). */
    const imageContent = (): ShareImageContentT => ({
        brand: `${t("news_app_title", { ns: "apps" })} · ${t("site_title", { ns: "common" })}`,
        main: { text: article.title, language: article.language },
        ...(article.summary ? { secondary: { text: article.summary, language: article.language } } : {}),
        interfaceRtl: i18n.dir() === "rtl",
        source: [article.source, article.publishedAt ? formatDate(article.publishedAt, article.language, "long") : ""].filter(Boolean).join(" · "),
        sourceLanguage: article.language,
        link: hostOf(article.url),
    })

    return (
        <article
            dir={localeDirection(article.language)}
            lang={article.language}
            // a card of its own, like the items of the other mini-apps; the whole card is the link
            className={cn(
                "relative flex gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors hover:border-highlight/60",
                featured ? "flex-col" : "flex-row",
            )}
        >
            {featured && <ArticleImage src={article.image} featured />}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-highlight">
                        <SourceIcon id={article.sourceId} />
                        {article.source}
                    </span>
                    {when && <time dateTime={article.publishedAt} suppressHydrationWarning>{when}</time>}
                    {read && (
                        <span className="inline-flex items-center gap-1">
                            <RiCheckLine aria-hidden className="size-3.5" />
                            {t("read_badge")}
                        </span>
                    )}
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setImageOpen(true)}
                        aria-label={t("share_image", { ns: "common" })}
                        title={t("share_image", { ns: "common" })}
                        // above the link that covers the card, so it opens the image instead of the article
                        className="relative z-10 ms-auto size-8 text-muted-foreground hover:text-highlight"
                    >
                        <RiImageLine className="size-4" aria-hidden />
                    </Button>
                </div>
                <h2 className={cn("m-0 font-semibold leading-snug", featured ? "text-2xl" : "text-lg", read && "text-muted-foreground")}>
                    <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onOpen(article)}
                        onAuxClick={(event) => event.button === 1 && onOpen(article)}
                        className="text-inherit after:absolute after:inset-0 hover:text-highlight hover:underline"
                    >
                        {article.title}
                        <span className="sr-only"> ({t("open_article")})</span>
                    </a>
                </h2>
                {article.summary && (
                    <p className={cn("text-sm leading-relaxed text-muted-foreground", featured ? "line-clamp-4" : "line-clamp-2 sm:line-clamp-3")}>
                        {article.summary}
                    </p>
                )}
            </div>
            {!featured && <ArticleImage src={article.image} featured={false} />}

            {/* mounted only while open: it draws the image as it opens */}
            {isImageOpen && (
                <ShareImageModal
                    open
                    onClose={() => setImageOpen(false)}
                    content={imageContent()}
                    shareTitle={article.title}
                    fileName={`news-${article.id}`}
                    url={article.url}
                />
            )}
        </article>
    )
}
