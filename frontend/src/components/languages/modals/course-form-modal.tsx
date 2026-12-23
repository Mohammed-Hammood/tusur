"use client"
import { Suspense, useState, type FormEvent } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { useMutation } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell"
import { ImageInput } from "@/components/shared/image-input"
import { ImageSelectorModal } from "@/components/shared/modals/image-selector"
import { CONTENT_LANGUAGES, languageLabelKey, type ContentLanguageT } from "@/components/shared/language-select/languages"
import { Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea } from "@/components/shared/shadcn-ui"
import { toImage } from "@/shared/api/backend"
import { localeDirection } from "@/shared/lib/locale-direction"
import type { ImageTypes } from "@/shared/types"
import { COURSE_LEVELS } from "../constants"
import { deleteOwnCourse, saveOwnCourse, useOwnCoursesCache } from "../queries"
import type { CourseT, OwnCourseT } from "../types"
import { DeleteButton, Field, SELECT_LIST } from "./own-course-form-parts"

const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), { loading: () => null })

type Props = {
    open: boolean
    onClose: () => void
    /** The course to edit; without it a new course of `language` is created. */
    course?: OwnCourseT | null
    language: ContentLanguageT
    onSaved?: (course: CourseT) => void
    onDeleted?: () => void
}

/** Adds a course of the site, or edits / deletes one (admins). */
export function CourseFormModal({ open, onClose, course, language, onSaved, onDeleted }: Props): JSX.Element | null {
    const { t } = useTranslation("languages")
    if (!open) return null
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t(course ? "own_course_edit" : "own_course_add")} size="xl" expandable>
                {({ close, theme }) => (
                    <CourseForm course={course ?? null} language={language} theme={theme} onClose={close} onSaved={onSaved} onDeleted={onDeleted} />
                )}
            </ModalShell>
        </Suspense>
    )
}

type FormProps = Omit<Props, "open" | "onClose" | "course"> & { course: OwnCourseT | null; theme: ModalTheme; onClose: () => void }

function CourseForm({ course, language, theme, onClose, onSaved, onDeleted }: FormProps) {
    const { t } = useTranslation("languages")
    const { t: tc } = useTranslation("common")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const invalidate = useOwnCoursesCache()
    const [lang, setLang] = useState<ContentLanguageT>(course?.language ?? language)
    const [title, setTitle] = useState(course?.title ?? "")
    const [description, setDescription] = useState(course?.description ?? "")
    const [level, setLevel] = useState(course?.level ?? 0)
    const [isPublic, setIsPublic] = useState(course?.isPublic ?? false)
    const [cover, setCover] = useState<ImageTypes | null>(course?.cover ? toImage(course.cover, "") : null)
    const [pickerOpen, setPickerOpen] = useState(false)

    const save = useMutation({
        mutationFn: () => saveOwnCourse(course?.id ?? null, {
            language: lang, title: title.trim(), description: description.trim(), level, cover_id: cover?.id || null, is_public: isPublic,
        }, token),
        onSuccess: async (saved) => { await invalidate(); onSaved?.(saved); onClose() },
        onError: handleError,
    })
    const remove = useMutation({
        mutationFn: () => deleteOwnCourse(course!.id, token),
        onSuccess: async () => { await invalidate(); onDeleted?.(); onClose() },
        onError: handleError,
    })
    const busy = save.isPending || remove.isPending
    useModalBusy(busy)

    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (title.trim() && !busy) save.mutate()
    }
    const dir = localeDirection(lang)

    return (
        <form onSubmit={submit} className="flex flex-col gap-4 p-1">
            <Field id="own-course-title" label={t("own_title")}>
                <Input id="own-course-title" dir={dir} value={title} maxLength={300} required onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field id="own-course-description" label={t("own_description")}>
                <Textarea id="own-course-description" dir={dir} rows={4} value={description} maxLength={5000} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
                <Field label={t("own_language")}>
                    <Select value={lang} onValueChange={(value) => setLang(value as ContentLanguageT)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent {...SELECT_LIST}>
                            {CONTENT_LANGUAGES.map((code) => <SelectItem key={code} value={code}>{tc(languageLabelKey(code))}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label={t("own_level")}>
                    <Select value={String(level)} onValueChange={(value) => setLevel(Number(value))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent {...SELECT_LIST}>
                            <SelectItem value="0">{t("own_level_none")}</SelectItem>
                            {COURSE_LEVELS.map((item) => <SelectItem key={item.value} value={String(item.value)}>{t(item.key)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label={t("own_visibility")}>
                    <Select value={isPublic ? "public" : "draft"} onValueChange={(value) => setIsPublic(value === "public")}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent {...SELECT_LIST}>
                            <SelectItem value="draft">{t("own_draft")}</SelectItem>
                            <SelectItem value="public">{t("own_public")}</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
            </div>
            <ImageInput labelInnerText="own_cover" image={cover} setImage={setCover} setImageSelectorModal={setPickerOpen} />
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                    <Button type="submit" disabled={busy || !title.trim()}>{t("own_save")}</Button>
                    <Button type="button" variant="outline" onClick={onClose}>{t("own_cancel")}</Button>
                </div>
                {course && <DeleteButton disabled={busy} onDelete={() => remove.mutate()} />}
            </div>
            <ImageSelectorModal open={pickerOpen} onClose={() => setPickerOpen(false)} image={cover} setImage={(image: ImageTypes) => setCover(image)} theme={theme} />
        </form>
    )
}
