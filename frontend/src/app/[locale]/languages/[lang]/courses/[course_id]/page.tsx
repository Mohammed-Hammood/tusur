"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/components/shared/hooks"
import { RiAddLine, RiEditLine } from "react-icons/ri"
import type { ContentLanguageT } from "@/components/shared/language-select/languages"
import { useTranslation } from "react-i18next"
import { CourseFormModal, LessonFormModal, LessonsHistory, LessonsList, SavedWords, useCourse, useCourseLessons } from "@/components/languages"
import { useReaderStore } from "@/components/languages/store"
import { SocialShareModal } from "@/components/shared/modals"
import { RiShareLine } from "react-icons/ri"
import { isOwnId, levelKey, lingqCourseUrl } from "@/components/languages/lib"
import { PathBar } from "@/components/shared/path-bar"
import { Badge, Button, Skeleton } from "@/components/shared/shadcn-ui"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { formatClock } from "@/shared/lib/datetime"

/** A course: its description in the side column and the list of its lessons. */
export default function LanguageCoursePage() {
    const { t } = useTranslation("languages")
    const { lang, course_id } = useParams<{ lang: string; course_id: string }>()
    const { data: course, isLoading, isError, refetch } = useCourse(lang, course_id)
    const lessons = useCourseLessons(lang, course_id)
    const allLessons = lessons.data?.pages.flatMap((page) => page.lessons) ?? []
    const total = lessons.data?.pages[0]?.count ?? 0
    const [shareOpen, setShareOpen] = useState(false)
    const { isAdmin } = useAuth()
    const router = useRouter()
    const [editOpen, setEditOpen] = useState(false)
    const [addLessonOpen, setAddLessonOpen] = useState(false)
    const own = course?.own
    // the lessons history is saved on the device: read it on the client
    const loadReader = useReaderStore((state) => state.load)
    const allProgress = useReaderStore((state) => state.progress)
    const history = useReaderStore((state) => state.history)
    // progress of this course: finished lessons, and lessons opened at least once
    const courseProgress = useMemo(() => {
        const id = Number(course_id)
        const map = new Map(allProgress.filter((item) => item.lang === lang && item.courseId === id).map((item) => [item.lessonId, item]))
        const opened = new Set([...map.keys(), ...history.filter((item) => item.lang === lang && item.courseId === id).map((item) => item.id)])
        return { map, opened: opened.size, finished: [...map.values()].filter((item) => item.finished).length }
    }, [allProgress, history, lang, course_id])
    useEffect(() => loadReader(), [loadReader])

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: course?.title ?? "", path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-3">
                        {isLoading ? (
                            <>
                                <Skeleton className="aspect-video w-full" />
                                <Skeleton className="h-6 w-3/4" />
                            </>
                        ) : course ? (
                            <>
                                {course.imageUrl && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={course.imageUrl} alt="" className="aspect-video w-full rounded-md object-cover" />
                                )}
                                <h1 className="text-xl font-bold leading-tight" dir="auto">{course.title}</h1>
                                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                    {course.level && <Badge variant="secondary">{t(levelKey(course.level), { defaultValue: course.level })}</Badge>}
                                    <span>{t("lessons_count", { count: course.lessonsCount })}</span>
                                    {course.duration > 0 && <span dir="ltr">{formatClock((course.duration) * 1000, { hours: "auto" })}</span>}
                                </div>
                                {course.providerName && <p className="text-xs text-muted-foreground">{t("by", { name: course.providerName })}</p>}
                                {course.lessonsCount > 0 && courseProgress.opened > 0 && (
                            <div className="flex flex-col gap-1">
                                <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={course.lessonsCount} aria-valuenow={courseProgress.opened} aria-label={t("course_progress")}>
                                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (courseProgress.opened / course.lessonsCount) * 100)}%` }} />
                                </div>
                                <p className="text-xs text-muted-foreground">{t("course_progress_text", { opened: courseProgress.opened, total: course.lessonsCount, finished: courseProgress.finished })}</p>
                            </div>
                        )}
                        {course.description && (
                                    <p className="whitespace-pre-line text-sm text-muted-foreground" dir="auto">{course.description}</p>
                                )}
                            </>
                        ) : isError ? (
                            <div className="flex flex-col items-start gap-2">
                                <p className="font-medium">{t("error_title")}</p>
                                <Button variant="secondary" size="sm" onClick={() => refetch()}>{t("retry")}</Button>
                            </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link href={AppRoutes.languages}>{t("all_courses")}</Link>
                            </Button>
                            {isAdmin && own && (
                                <>
                                    <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setEditOpen(true)}>
                                        <RiEditLine aria-hidden /> {t("own_course_edit")}
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setAddLessonOpen(true)}>
                                        <RiAddLine aria-hidden /> {t("own_lesson_add")}
                                    </Button>
                                </>
                            )}
                            {course && (
                                <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setShareOpen(true)}>
                                    <RiShareLine aria-hidden /> {t("share")}
                                </Button>
                            )}
                        </div>
                    </SideCard>
                    <SavedWords lang={lang} />
                    <LessonsHistory lang={lang} />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-col gap-3">
                    <div className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
                        <h2 className="border-b border-border px-3 py-2 font-semibold">
                            {t("lessons_title")}{total ? ` (${total})` : ""}
                        </h2>
                        {lessons.isLoading ? (
                            <div className="flex flex-col gap-2 p-3">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
                        ) : lessons.isError ? (
                            <p className="p-6 text-center text-muted-foreground">{t("error_title")}</p>
                        ) : (
                            <LessonsList lessons={allLessons} language={lang} progress={courseProgress.map} />
                        )}
                    </div>
                    {lessons.hasNextPage && (
                        <Button variant="outline" className="self-center" disabled={lessons.isFetchingNextPage} onClick={() => lessons.fetchNextPage()}>
                            {t("show_more")}
                        </Button>
                    )}
                </section>
            </SideLayout>
            {/* LingQ's courses: the real course page on lingq.com; the site's own: this page */}
            <SocialShareModal
                open={shareOpen}
                onClose={() => setShareOpen(false)}
                item={course ? {
                    title: course.title,
                    path: isOwnId(course.id) ? AppRoutes.language_course({ lang, course_id: course.id }) : lingqCourseUrl(lang, course.id),
                    image: course.imageUrl,
                } : null}
            />
            {own && (
                <>
                    <CourseFormModal
                        open={editOpen}
                        onClose={() => setEditOpen(false)}
                        course={own}
                        language={own.language}
                        onSaved={(saved) => { if (saved.own && saved.own.language !== lang) router.replace(AppRoutes.language_course({ lang: saved.own.language, course_id: saved.id })) }}
                        onDeleted={() => router.replace(AppRoutes.languages)}
                    />
                    <LessonFormModal
                        open={addLessonOpen}
                        onClose={() => setAddLessonOpen(false)}
                        courseId={own.id}
                        language={own.language as ContentLanguageT}
                        onSaved={(lesson) => router.push(AppRoutes.language_lesson({ lang, lesson_id: lesson.id }))}
                    />
                </>
            )}
        </main>
    )
}
