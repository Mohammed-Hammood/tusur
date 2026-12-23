"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiShareLine, RiTimeLine } from "react-icons/ri"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import {
    Badge,
    Button,
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { ArticleTypes } from "@/shared/types";
import { useArticleCategoryName } from "../hooks"
import { localeDirection } from "@/shared/lib/locale-direction"
import { formatDateTime, timeAgo } from "@/shared/lib/datetime"

type Props = {
    article: ArticleTypes
    /** Show the "Private" badge (admins also see articles that aren't public). */
    showPrivate?: boolean
    onCategoryClick: (category: string) => void
    onShare: (article: ArticleTypes) => void
}

/** Card of one article in the list of the articles page. */
export function ArticleCard({ article, showPrivate = false, onCategoryClick, onShare }: Props) {
    const { t, i18n } = useTranslation()
    const categoryName = useArticleCategoryName()
    const image = typeof article.image !== "string" ? article.image?.cdn : ""
    const href = AppRoutes.article({
        article_id: article.id,
        article_slug: article.title.replaceAll(" ", "-"),
    })

    return (
        <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-md sm:flex-row">
            {/* Column 1: the image, at the start of the card (left in LTR, right in RTL). */}
            <Link
                href={href}
                className="block shrink-0 overflow-hidden bg-muted sm:w-56 md:w-64"
                tabIndex={-1}
                aria-hidden
            >
                {image ? (
                    <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="aspect-video h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] sm:aspect-auto sm:min-h-40"
                    />
                ) : (
                    <div className="aspect-video h-full w-full sm:aspect-auto sm:min-h-40" />
                )}
            </Link>

            {/* Column 2: title, summary, then category and buttons. */}
            <div className="flex min-w-0 flex-1 flex-col">
                <CardHeader className="p-4 pb-2">
                    <CardTitle lang={article.language} dir={localeDirection(article.language)} className="text-lg leading-snug">
                        <Link href={href} className="hover:underline">
                            {article.title}
                        </Link>
                    </CardTitle>
                </CardHeader>

                <CardContent className="flex-1 px-4 pb-3">
                    <p lang={article.language} dir={localeDirection(article.language)} className="line-clamp-3 text-sm text-muted-foreground">{article.summary}</p>
                </CardContent>

                <CardFooter className="flex items-center justify-between gap-2 px-4 pb-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => onCategoryClick(article.category.toLowerCase())}
                            title={t("categories")}
                            className="rounded-full bg-transparent"
                        >
                            <Badge variant="secondary" className="cursor-pointer">
                                {categoryName(article.category)}
                            </Badge>
                        </button>
                        {showPrivate && !article.is_public && <Badge variant="outline">{t("article_private")}</Badge>}
                        {/* when it was published: "3 days ago", the full date on hover */}
                        {article.timestamp && (
                            <time
                                dateTime={article.timestamp}
                                title={formatDateTime(article.timestamp, i18n.language)}
                                className="inline-flex items-center gap-1 text-xs text-muted-foreground"
                            >
                                <RiTimeLine aria-hidden className="size-3.5" />
                                {timeAgo(article.timestamp, i18n.language)}
                            </time>
                        )}
                    </div>

                    <div className="flex items-center gap-1">
                        <FavoritesToggler
                            objectId={article.id}
                            image={image ?? ""}
                            title={article.title}
                            type="Article"
                            slug=""
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            aria-label={t("share")}
                            title={t("share")}
                            onClick={() => onShare(article)}
                        >
                            <RiShareLine className="h-4 w-4" />
                        </Button>
                    </div>
                </CardFooter>
            </div>
        </Card>
    )
}
