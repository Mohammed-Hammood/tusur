"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useAuth } from "@/components/shared/hooks"
import { RiEditLine, RiTranslate2 } from "react-icons/ri"
import { useTranslation } from "react-i18next"
import { RiArrowLeftSLine, RiArrowRightSLine, RiShareLine } from "react-icons/ri"
import { SocialShareModal } from "@/components/shared/modals"
import { lessonQuery, LessonFormModal, LessonReader, LessonsHistory, ReaderSettings, SavedWords, StudyTimer, useLesson, WordTranslationsModal } from "@/components/languages"
import { useQueryClient } from "@tanstack/react-query"
import { useReaderStore } from "@/components/languages/store"
import { isOwnId, levelKey, lingqLessonUrl, textDirection } from "@/components/languages/lib"
import { PathBar } from "@/components/shared/path-bar"
import { Badge, Button, Skeleton } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { READER_SITE_FONT } from "@/shared/constants"
import { cn } from "@/shared/lib"
import type { ReaderThemeT } from "@/shared/types"
import { formatClock } from "@/shared/lib/datetime"

/** Reading themes of the lesson area (a reading choice of the visitor, independent of the site colors). */
const READER_THEME_CLASSES: Record<ReaderThemeT, string> = {
    default: "bg-card text-card-foreground",
    sepia: "bg-[#f4ecd8] text-[#4a3b2a] [&_.text-muted-foreground]:text-[#7a6650]",
    dark: "bg-neutral-900 text-neutral-100 [&_.text-muted-foreground]:text-neutral-400 [&_audio]:scheme-dark",
}

/** The lesson reader: text with audio and word translations; the side column links to the course and the next lessons. */
export default function LanguageLessonPage() {
    const { t, i18n } = useTranslation("languages")
    const { lang, lesson_id } = useParams<{ lang: string; lesson_id: string }>()
    const { data: lesson, isLoading, isError, refetch } = useLesson(lang, lesson_id, i18n.language)
    const [shareOpen, setShareOpen] = useState(false)
    const settings = useReaderStore((state) => state.settings)
    const loadReader = useReaderStore((state) => state.load)
    const addToHistory = useReaderStore((state) => state.addToHistory)

    // saved settings / history are read on the client only (the server render uses the defaults)
    useEffect(() => loadReader(), [loadReader])

    // the next lesson is downloaded while this one is read, so "Next" opens at once
    const queryClient = useQueryClient()
    const { token, isAdmin } = useAuth()
    const router = useRouter()
    const [editOpen, setEditOpen] = useState(false)
    const [wordsOpen, setWordsOpen] = useState(false)
    useEffect(() => {
        if (!lesson?.nextLessonId) return
        void queryClient.prefetchQuery(lessonQuery(lang, lesson.nextLessonId, i18n.language, token, isAdmin))
    }, [lesson?.nextLessonId, lang, i18n.language, queryClient, token, isAdmin])

    // every opened lesson goes to the top of the history
    useEffect(() => {
        if (!lesson) return
        loadReader()
        addToHistory({ id: lesson.id, lang, title: lesson.title, courseTitle: lesson.courseTitle, imageUrl: lesson.imageUrl })
    }, [lesson, lang, loadReader, addToHistory])

    const courseHref = lesson?.courseId ? AppRoutes.language_course({ lang, course_id: lesson.courseId }) : AppRoutes.languages

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={lesson ? [{ title: lesson.courseTitle, path: courseHref }, { title: lesson.title, path: "" }] : []} />
            <SideLayout>
                <SideColumn>
                    <CollapsibleSideCard
                        headingAs="h1"
                        label={lesson?.title ?? ""}
                        title={isLoading
                            ? <Skeleton className="h-6 w-48" />
                            : <span lang={lang} dir={textDirection(lang)} className="block text-xl font-bold leading-tight">{lesson?.title}</span>}
                    >
                        {lesson && (
                            <>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setShareOpen(true)}>
                                        <RiShareLine aria-hidden /> {t("share")}
                                    </Button>
                                    {isAdmin && lesson.own && (
                                        <>
                                            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setEditOpen(true)}>
                                                <RiEditLine aria-hidden /> {t("own_lesson_edit")}
                                            </Button>
                                            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => setWordsOpen(true)}>
                                                <RiTranslate2 aria-hidden /> {t("words_edit")}
                                            </Button>
                                        </>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                    {lesson.level && <Badge variant="secondary">{t(levelKey(lesson.level), { defaultValue: lesson.level })}</Badge>}
                                    {lesson.duration > 0 && <span dir="ltr">{formatClock((lesson.duration) * 1000, { hours: "auto" })}</span>}
                                </div>
                                {lesson.description && <p className="text-sm text-muted-foreground" dir="auto">{lesson.description}</p>}
                                {lesson.articleId !== undefined && (
                                    <Link href={AppRoutes.article({ article_id: lesson.articleId, article_slug: lesson.title.replaceAll(" ", "+") })} className="text-sm font-medium hover:underline">
                                        {t("open_article")}
                                    </Link>
                                )}
                                {lesson.courseTitle && (
                                    <Link href={courseHref} className="text-sm font-medium hover:underline" dir="auto">{lesson.courseTitle}</Link>
                                )}
                            </>
                        )}

                        <nav className="flex gap-2" aria-label={t("lesson_navigation")}>
                            <Button asChild={!!lesson?.previousLessonId} variant="outline" size="sm" className="flex-1 gap-1" disabled={!lesson?.previousLessonId}>
                                {lesson?.previousLessonId ? (
                                    <Link href={AppRoutes.language_lesson({ lang, lesson_id: lesson.previousLessonId })}>
                                        <RiArrowLeftSLine className="rtl:-scale-x-100" aria-hidden /> {t("previous_lesson")}
                                    </Link>
                                ) : <span><RiArrowLeftSLine className="rtl:-scale-x-100" aria-hidden /> {t("previous_lesson")}</span>}
                            </Button>
                            <Button asChild={!!lesson?.nextLessonId} variant="outline" size="sm" className="flex-1 gap-1" disabled={!lesson?.nextLessonId}>
                                {lesson?.nextLessonId ? (
                                    <Link href={AppRoutes.language_lesson({ lang, lesson_id: lesson.nextLessonId })}>
                                        {t("next_lesson")} <RiArrowRightSLine className="rtl:-scale-x-100" aria-hidden />
                                    </Link>
                                ) : <span>{t("next_lesson")} <RiArrowRightSLine className="rtl:-scale-x-100" aria-hidden /></span>}
                            </Button>
                        </nav>
                    </CollapsibleSideCard>
                    <StudyTimer />
                    <ReaderSettings />
                    <SavedWords lang={lang} />
                    <LessonsHistory lang={lang} currentLessonId={lesson?.id} />
                </SideColumn>

                <section className={cn("mx-auto w-full min-w-0 rounded-lg border border-border p-4 transition-colors sm:p-6", READER_THEME_CLASSES[settings.readerTheme])} style={{ maxWidth: settings.width }}>
                    {isLoading ? (
                        <div className="flex flex-col gap-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)}</div>
                    ) : isError || !lesson ? (
                        <div className="flex flex-col items-center gap-3 p-6 text-center">
                            <p className="font-medium">{t("error_title")}</p>
                            <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>
                        </div>
                    ) : (
                        <LessonReader
                            // a new reader per lesson: translations, repeat and "continue" belong to one lesson
                            key={lesson.id}
                            lesson={lesson}
                            language={lang}
                            fontSize={settings.fontSize}
                            fontFamily={settings.fontFamily === READER_SITE_FONT ? undefined : settings.fontFamily}
                            lineHeight={settings.lineHeight}
                        />
                    )}
                </section>
            </SideLayout>
            {/* LingQ's lessons: the real lesson page on lingq.com; the site's own: this page */}
            <SocialShareModal
                open={shareOpen}
                onClose={() => setShareOpen(false)}
                item={lesson ? {
                    title: lesson.title,
                    path: isOwnId(lesson.id) || lesson.articleId !== undefined ? AppRoutes.language_lesson({ lang, lesson_id: lesson.id }) : lingqLessonUrl(lang, lesson.id),
                    image: lesson.imageUrl,
                } : null}
            />
            {isAdmin && lesson?.own && (
                <WordTranslationsModal open={wordsOpen} onClose={() => setWordsOpen(false)} lesson={lesson.own} language={lang} />
            )}
            {lesson?.own && (
                <LessonFormModal
                    open={editOpen}
                    onClose={() => setEditOpen(false)}
                    courseId={lesson.own.courseId}
                    language={lang}
                    lesson={lesson.own}
                    onDeleted={() => router.replace(courseHref)}
                />
            )}
        </main>
    )
}
