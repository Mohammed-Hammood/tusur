"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiDeleteBinLine, RiLoader4Line } from "react-icons/ri"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { Apps } from "@/shared/constants/apps-list"
import type { FavoriteItemT } from "../types"

type Props = {
    item: FavoriteItemT
    onDelete: () => void
    /** The item is being removed (the delete button is busy). */
    deleting?: boolean
}

/** One favorite of the list: its picture, its title (a link to its page), its type and a delete button. */
export function FavoriteCard({ item, onDelete, deleting = false }: Props) {
    const { t } = useTranslation("favorites")
    // an app is shown in the language of the page; other titles are free text in any language (`dir="auto"` follows the text)
    const app = item.type === "App" ? Apps.find((a) => a.id.toString() === item.objectId.toString()) : undefined
    const title = app ? t(app.title, { ns: "apps", defaultValue: item.title }) : item.title

    return (
        <article className="group flex min-h-[110px] overflow-hidden rounded-lg border border-border bg-card text-card-foreground transition-shadow hover:shadow-md">
            {item.image && (
                <Link href={item.path} tabIndex={-1} aria-hidden className="block w-28 shrink-0 overflow-hidden bg-muted min-[601px]:w-40">
                    {/* eslint-disable-next-line @next/next/no-img-element -- pictures of any site, saved with the favorite */}
                    <img
                        src={item.image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                </Link>
            )}

            <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
                <h2 className="text-base font-semibold leading-snug sm:text-lg">
                    <Link href={item.path} dir="auto" title={title} className="line-clamp-2 wrap-break-word text-start hover:text-highlight hover:underline">
                        {title}
                    </Link>
                </h2>

                <div className="mt-auto flex items-center justify-between gap-2">
                    <Badge variant="outline" className="border-highlight/40 text-highlight">{t(item.type.toLowerCase())}</Badge>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={t("delete")}
                        title={t("delete")}
                        disabled={deleting}
                        aria-busy={deleting}
                        onClick={onDelete}
                    >
                        {deleting ? <RiLoader4Line aria-hidden className="size-4 animate-spin" /> : <RiDeleteBinLine aria-hidden className="size-4" />}
                    </Button>
                </div>
            </div>
        </article>
    )
}
