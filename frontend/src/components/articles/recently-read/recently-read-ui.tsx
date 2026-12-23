"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiDeleteBinLine, RiHistoryLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { timeAgo } from "@/shared/lib/datetime"
import { useArticlesHistoryStore } from "../store"
import { ArticleLinkRow } from "../article-link-row"

/** Articles shown in the card. */
const SHOWN = 10
const CONFIRM_MS = 3000

type Props = {
    /** The article on screen: not listed (it is the one being read). */
    currentId?: number
}

/** Side card of the article page: the last articles opened on this device, with links back to them. */
export function RecentlyRead({ currentId }: Props) {
    const { t, i18n } = useTranslation("articles")
    const { items, loaded, remove, clear } = useArticlesHistoryStore()
    const [confirmClear, setConfirmClear] = useState(false)
    const list = items.filter(item => item.id !== currentId).slice(0, SHOWN)

    const onClear = () => {
        if (!confirmClear) {
            setConfirmClear(true)
            setTimeout(() => setConfirmClear(false), CONFIRM_MS)
            return
        }
        clear()
        setConfirmClear(false)
    }

    return (
        <CollapsibleSideCard
            label={t("recently_read_title")}
            title={<span className="flex items-center gap-2"><RiHistoryLine aria-hidden /> {t("recently_read_title")}</span>}
        >
            {list.length > 0 && (
                <div className="flex justify-end">
                    <Button type="button" size="sm" variant={confirmClear ? "destructive" : "ghost"} className="h-8 gap-1.5 px-2" onClick={onClear}>
                        <RiDeleteBinLine aria-hidden /> {t(confirmClear ? "recently_read_clear_confirm" : "recently_read_clear")}
                    </Button>
                </div>
            )}

            {!loaded ? null : list.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("recently_read_empty")}</p>
            ) : (
                <ul className="flex flex-col gap-1.5">
                    {list.map(item => (
                        <li key={item.id} className="group relative">
                            <ArticleLinkRow
                                href={item.path}
                                title={item.title}
                                image={item.image}
                                language={item.language}
                                meta={timeAgo(item.opened, i18n.language)}
                                withEndButton
                            />
                            <button
                                type="button"
                                onClick={() => remove(item.id)}
                                title={t("recently_read_remove")}
                                aria-label={`${t("recently_read_remove")}: ${item.title}`}
                                className="absolute inset-e-1.5 top-1.5 rounded bg-transparent p-0.5 text-muted-foreground opacity-60 hover:bg-accent hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}
