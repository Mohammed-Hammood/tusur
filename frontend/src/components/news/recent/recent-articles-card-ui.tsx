"use client"
import { useTranslation } from "react-i18next"
import { RiDeleteBinLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { timeAgo } from "@/shared/lib/datetime"
import type { RecentArticleT } from "../types"

type RecentArticlesCardProps = {
    items: readonly RecentArticleT[]
    onClear: () => void
}

/** The articles the visitor opened last, on this device. */
export function RecentArticlesCard({ items, onClear }: RecentArticlesCardProps) {
    const { t, i18n } = useTranslation("news")

    return (
        <CollapsibleSideCard title={t("recent_title")} label={t("recent_title")}>
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("recent_empty")}</p>
            ) : (
                <>
                    <ul className="m-0 flex list-none flex-col gap-3 p-0">
                        {items.map((item) => (
                            <li key={item.id} className="flex flex-col gap-0.5">
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    dir="auto"
                                    lang={item.language}
                                    className="line-clamp-2 text-sm font-semibold leading-snug text-inherit hover:text-highlight hover:underline"
                                >
                                    {item.title}
                                </a>
                                <p className="flex gap-3 text-xs text-muted-foreground">
                                    <span dir="auto">{item.source}</span>
                                    <time dateTime={item.at}>{timeAgo(item.at, i18n.language)}</time>
                                </p>
                            </li>
                        ))}
                    </ul>
                    <Button type="button" variant="outline" size="sm" className="gap-2 self-start" onClick={onClear}>
                        <RiDeleteBinLine aria-hidden /> {t("clear_history")}
                    </Button>
                </>
            )}
        </CollapsibleSideCard>
    )
}
