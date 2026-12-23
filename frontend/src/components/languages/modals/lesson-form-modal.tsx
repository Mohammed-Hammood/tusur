"use client"
import { Suspense, useState, type FormEvent } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { useMutation } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useModalBusy } from "@/components/shared/modal-shell"
import { Button, Input, Textarea } from "@/components/shared/shadcn-ui"
import { textDirection } from "../lib"
import { deleteOwnLesson, fillWordTranslations, saveOwnLesson, useOwnCoursesCache } from "../queries"
import type { LessonT, OwnLessonT } from "../types"
import { DeleteButton, Field } from "./own-course-form-parts"

const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), { loading: () => null })

const TEXT_MAX = 50_000

type Props = {
    open: boolean
    onClose: () => void
    /** API id of the course the lesson belongs to. */
    courseId: number
    /** The language of the course (direction of the texts). */
    language: string
    /** The lesson to edit; without it a lesson is added at the end of the course. */
    lesson?: OwnLessonT | null
    onSaved?: (lesson: LessonT) => void
    onDeleted?: () => void
}

/** Adds a lesson to a course of the site, or edits / deletes one (admins). */
export function LessonFormModal({ open, onClose, ...props }: Props): JSX.Element | null {
    const { t } = useTranslation("languages")
    if (!open) return null
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t(props.lesson ? "own_lesson_edit" : "own_lesson_add")} size="2xl" expandable>
                {({ close }) => <LessonForm {...props} onClose={close} />}
            </ModalShell>
        </Suspense>
    )
}

function LessonForm({ courseId, language, lesson, onClose, onSaved, onDeleted }: Omit<Props, "open">) {
    const { t } = useTranslation("languages")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const invalidate = useOwnCoursesCache()
    const [title, setTitle] = useState(lesson?.title ?? "")
    const [description, setDescription] = useState(lesson?.description ?? "")
    const [text, setText] = useState(lesson?.text ?? "")
    const [audioUrl, setAudioUrl] = useState(lesson?.audioUrl ?? "")
    const [minutes, setMinutes] = useState(lesson ? Math.floor(lesson.duration / 60) : 0)
    const [seconds, setSeconds] = useState(lesson ? lesson.duration % 60 : 0)

    const save = useMutation({
        mutationFn: () => saveOwnLesson(courseId, lesson?.id ?? null, {
            title: title.trim(),
            description: description.trim(),
            text,
            audio_url: audioUrl.trim(),
            duration: Math.max(0, minutes * 60 + seconds),
        }, token),
        onSuccess: async (saved) => {
            // goes on after the modal closes. Without it (translator down...) a word is translated when it is clicked
            if (saved.own && saved.own.text !== lesson?.text) {
                void fillWordTranslations(saved.own.id, saved.own.text, language, token).then(invalidate).catch(() => undefined)
            }
            await invalidate()
            onSaved?.(saved)
            onClose()
        },
        onError: handleError,
    })
    const remove = useMutation({
        mutationFn: () => deleteOwnLesson(lesson!.id, token),
        onSuccess: async () => { await invalidate(); onDeleted?.(); onClose() },
        onError: handleError,
    })
    const busy = save.isPending || remove.isPending
    useModalBusy(busy)

    const valid = title.trim() && text.trim()
    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (valid && !busy) save.mutate()
    }
    const dir = textDirection(language)

    return (
        <form onSubmit={submit} className="flex flex-col gap-4 p-1">
            <Field id="own-lesson-title" label={t("own_title")}>
                <Input id="own-lesson-title" lang={language} dir={dir} value={title} maxLength={300} required onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field id="own-lesson-description" label={t("own_description")}>
                <Textarea id="own-lesson-description" lang={language} dir={dir} rows={2} value={description} maxLength={5000} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <Field id="own-lesson-text" label={`${t("own_text")} (${text.length}/${TEXT_MAX})`} hint={t("own_text_hint")}>
                <Textarea id="own-lesson-text" lang={language} dir={dir} rows={14} value={text} maxLength={TEXT_MAX} required onChange={(e) => setText(e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <Field id="own-lesson-audio" label={t("own_audio_url")} hint={t("own_audio_hint")}>
                    <Input id="own-lesson-audio" type="url" dir="ltr" value={audioUrl} maxLength={1000} placeholder="https://…" onChange={(e) => setAudioUrl(e.target.value)} />
                </Field>
                <Field label={t("own_duration")}>
                    <div className="flex items-center gap-1" dir="ltr">
                        <Input type="number" min={0} max={1440} className="w-20" aria-label={t("own_minutes")} value={minutes} onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))} />
                        <span>:</span>
                        <Input type="number" min={0} max={59} className="w-20" aria-label={t("own_seconds")} value={seconds} onChange={(e) => setSeconds(Math.min(59, Math.max(0, Number(e.target.value) || 0)))} />
                    </div>
                </Field>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                    <Button type="submit" disabled={busy || !valid}>{t("own_save")}</Button>
                    <Button type="button" variant="outline" onClick={onClose}>{t("own_cancel")}</Button>
                </div>
                {lesson && <DeleteButton disabled={busy} onDelete={() => remove.mutate()} />}
            </div>
        </form>
    )
}
