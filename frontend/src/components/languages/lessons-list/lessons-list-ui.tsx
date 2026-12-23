"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCheckboxCircleFill, RiTimeLine, RiVolumeUpLine } from "react-icons/ri"
import { cn } from "@/shared/lib"
import type { LessonProgressT } from "@/shared/types"
import { AppRoutes } from "@/shared/routes"
import { textDirection } from "../lib"
import type { LessonSummaryT } from "../types"
import { formatClock } from "@/shared/lib/datetime"

type Props = {
    lessons: LessonSummaryT[]
    language: string
    /** progress saved on the device, by lesson id (finished ✓ / where the visitor stopped) */
    progress?: Map<number, LessonProgressT>
}

/** Numbered lessons of a course; each row opens the lesson reader. */
export function LessonsList({ lessons, language, progress }: Props) {
    const { t } = useTranslation("languages")
    return (
        <ol className="flex flex-col divide-y divide-border">
            {lessons.map((lesson, index) => (
                <li key={lesson.id}>
                    <Link
                        href={AppRoutes.language_lesson({ lang: language, lesson_id: lesson.id })}
                        className="flex items-center gap-3 px-3 py-2.5 hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                        <span className="w-7 shrink-0 text-center text-sm tabular-nums text-muted-foreground" dir="ltr">
                            {progress?.get(lesson.id)?.finished
                                ? <RiCheckboxCircleFill className="mx-auto size-5 text-green-600" aria-label={t("lesson_finished")} />
                                : index + 1}
                        </span>
                        <span lang={language} className={cn("min-w-0 flex-1 truncate font-medium", progress?.get(lesson.id)?.finished && "text-muted-foreground")} dir={textDirection(language)}>{lesson.title}</span>
                        {!progress?.get(lesson.id)?.finished && !!progress?.get(lesson.id)?.time && (
                            <span className="shrink-0 rounded bg-primary/10 px-1.5 text-xs text-primary" dir="ltr" title={t("continue_from")}>
                                {formatClock((progress.get(lesson.id)!.time) * 1000, { hours: "auto" })}
                            </span>
                        )}
                        {!progress?.get(lesson.id)?.finished && !!progress?.get(lesson.id)?.sentence && (
                            <span className="shrink-0 rounded bg-primary/10 px-1.5 text-xs text-primary">{t("lesson_started")}</span>
                        )}
                        <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                            {lesson.wordCount > 0 && <span>{t("words_count", { count: lesson.wordCount })}</span>}
                            {lesson.hasAudio && <RiVolumeUpLine aria-label={t("has_audio")} />}
                            {lesson.duration > 0 && (
                                <span className="inline-flex items-center gap-1" dir="ltr"><RiTimeLine aria-hidden />{formatClock((lesson.duration) * 1000, { hours: "auto" })}</span>
                            )}
                        </span>
                    </Link>
                </li>
            ))}
        </ol>
    )
}
