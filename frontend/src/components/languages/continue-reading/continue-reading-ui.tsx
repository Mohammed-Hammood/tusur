"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiPlayCircleLine } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { isContentLanguage } from "@/components/shared/language-select"
import { SideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { textDirection } from "../lib"
import { useReaderStore } from "../store"
import { formatClock } from "@/shared/lib/datetime"

/**
 * The last opened lesson of the learned language `lang`, with where the visitor stopped: one click to go on
 * (hidden before the first lesson of that language).
 */
export function ContinueReading({ lang }: { lang: string }) {
    const { t } = useTranslation("languages")
    const last = useReaderStore((state) => state.history.find((item) => item.lang === lang && isContentLanguage(item.lang)))
    const progress = useReaderStore((state) => (last ? state.progress.find((item) => item.key === `${last.lang}|${last.id}`) : undefined))
    if (!last) return null

    return (
        <SideCard className="gap-2">
            <p className="text-xs font-medium text-muted-foreground">{t("continue_title")}</p>
            <div className="flex items-center gap-3">
                {last.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={last.imageUrl} alt="" className="size-12 shrink-0 rounded object-cover" />
                )}
                <div className="min-w-0 flex-1">
                    <p lang={last.lang} className="truncate font-semibold" dir={textDirection(last.lang)}>{last.title}</p>
                    <p className="truncate text-xs text-muted-foreground" dir="auto">{last.courseTitle}</p>
                </div>
            </div>
            <Button asChild className="gap-1.5">
                <Link href={AppRoutes.language_lesson({ lang: last.lang, lesson_id: last.id })}>
                    <RiPlayCircleLine aria-hidden />
                    {progress && !progress.finished && progress.time > 5
                        ? <span>{t("continue_from")} <span dir="ltr">{formatClock((progress.time) * 1000, { hours: "auto" })}</span></span>
                        : t("continue_open")}
                </Link>
            </Button>
        </SideCard>
    )
}
