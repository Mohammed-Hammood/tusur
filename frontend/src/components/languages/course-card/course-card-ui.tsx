"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBookOpenLine, RiTimeLine } from "react-icons/ri"
import { Badge, badgeVariants } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { COURSE_LEVELS } from "../constants"
import { levelKey } from "../lib"
import { useCoursesFiltersStore } from "../store"
import type { CourseT } from "../types"
import { cn } from "@/shared/lib"
import { formatClock } from "@/shared/lib/datetime"

type Props = { course: CourseT; language: string }

/** A course of the catalog: cover, title, level (a click filters the catalog by it), number of lessons and length. */
export function CourseCard({ course, language }: Props) {
    const { t } = useTranslation("languages")
    const href = AppRoutes.language_course({ lang: language, course_id: course.id })
    const updateFilters = useCoursesFiltersStore((state) => state.updateFilters)
    const levelName = t(levelKey(course.level), { defaultValue: course.level })
    // the course has the name of its level ("Beginner 1"), the filter its number
    const level = COURSE_LEVELS.find((item) => item.key === levelKey(course.level))?.value

    return (
        <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground transition-shadow hover:shadow-md">
            <Link href={href} tabIndex={-1} aria-hidden className="block aspect-video overflow-hidden bg-muted">
                {course.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={course.imageUrl} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                )}
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-3">
                <h2 className="line-clamp-2 font-semibold leading-snug">
                    <Link href={href} className="hover:underline">{course.title}</Link>
                </h2>
                {course.providerName && (
                    <p className="truncate text-xs text-muted-foreground">{t("by", { name: course.providerName })}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    {course.own && !course.own.isPublic && <Badge variant="outline">{t("own_draft")}</Badge>}
                    {course.level && (level ? (
                        <button type="button" className={cn(badgeVariants({ variant: "secondary" }), "cursor-pointer")} onClick={() => updateFilters({ level })}>
                            {levelName}
                        </button>
                    ) : <Badge variant="secondary">{levelName}</Badge>)}
                    <span className="inline-flex items-center gap-1"><RiBookOpenLine aria-hidden /> {t("lessons_count", { count: course.lessonsCount })}</span>
                    {course.duration > 0 && (
                        <span className="inline-flex items-center gap-1" dir="ltr"><RiTimeLine aria-hidden /> {formatClock((course.duration) * 1000, { hours: "auto" })}</span>
                    )}
                </div>
            </div>
        </article>
    )
}

/** Placeholder with the same layout as <CourseCard/>. */
export function CourseCardSkeleton() {
    return (
        <div aria-hidden className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
            <div className="aspect-video animate-pulse bg-muted" />
            <div className="flex flex-col gap-2 p-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            </div>
        </div>
    )
}