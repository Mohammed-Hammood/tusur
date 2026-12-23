"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Star, Users } from "lucide-react"
import { Card } from "@/components/shared/shadcn-ui"
import { RatersModal } from "../modals/raters-modal/raters-modal"
import { useRaters } from "../hooks/use-raters"

/**
 * For the author of the article (and the admins): how many rated it and the average; a click opens the
 * window with who rated it. Nobody else sees this card.
 */
export function ArticleRatings({ articleId }: { articleId: number }) {
    const { t, i18n } = useTranslation("articles")
    const { count, average, isPending, isError } = useRaters(articleId, true)
    const [open, setOpen] = useState(false)

    if (isPending || isError) return null

    const averageText = average === null ? "" : average.toLocaleString(i18n.language, { maximumFractionDigits: 1 })
    const summary = [t("ratings_count", { count }), averageText && t("ratings_average", { average: averageText })]
        .filter(Boolean)
        .join(" · ")

    return (
        <Card className="flex flex-col gap-1 bg-card p-3 text-card-foreground">
            <button
                type="button"
                disabled={count === 0}
                onClick={() => setOpen(true)}
                title={count > 0 ? t("ratings_open") : t("ratings_empty")}
                className="flex items-center gap-2 self-start rounded-md bg-transparent px-1 py-0.5 text-sm font-medium outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:no-underline"
            >
                <Star aria-hidden className="size-4 fill-yellow-400 text-yellow-400" />
                <span>{summary}</span>
                {count > 0 && <Users aria-hidden className="size-4 text-muted-foreground" />}
            </button>
            <p className="px-1 text-xs text-muted-foreground">{t("ratings_private")}</p>
            <RatersModal open={open} onClose={() => setOpen(false)} articleId={articleId} description={summary} />
        </Card>
    )
}
