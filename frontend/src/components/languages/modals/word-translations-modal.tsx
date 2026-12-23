"use client"
import { Suspense, useMemo, useState, type FormEvent } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { useMutation } from "@tanstack/react-query"
import { RiTranslate2 } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useModalBusy } from "@/components/shared/modal-shell"
import { CONTENT_LANGUAGES, LanguageSelect, type ContentLanguageT } from "@/components/shared/language-select"
import { Button, Input, Skeleton } from "@/components/shared/shadcn-ui"
import { translateWith } from "@/components/shared/translator"
import { lessonWords, textDirection, translateWords, type WordTranslationT } from "../lib"
import { saveWordTranslations, useOwnCoursesCache, useWordTranslations, WORDS_TRANSLATOR } from "../queries"
import type { OwnLessonT } from "../types"
import { Field } from "./own-course-form-parts"

const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), { loading: () => null })

type Props = {
    open: boolean
    onClose: () => void
    lesson: OwnLessonT
    /** language of the lesson */
    language: string
}

/** The translations of the words of a lesson of the site, to fill and correct them (admins). */
export function WordTranslationsModal({ open, onClose, lesson, language }: Props): JSX.Element | null {
    const { t, i18n } = useTranslation("languages")
    const targets = CONTENT_LANGUAGES.filter((code) => code !== language)
    const [target, setTarget] = useState<ContentLanguageT>(targets.find((code) => code === i18n.language) ?? targets[0])
    if (!open) return null
    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("words_edit")} size="2xl" expandable>
                {({ close }) => (
                    <div className="flex flex-col gap-4 p-1">
                        <Field id="words-target" label={t("translate_to")} hint={t("words_edit_hint")}>
                            <LanguageSelect id="words-target" value={target} languages={targets} onChange={(value) => setTarget(value as ContentLanguageT)} />
                        </Field>
                        {/* each language has its own unsaved changes: none is carried to another one */}
                        <WordsForm key={target} lesson={lesson} language={language} target={target} onClose={close} />
                    </div>
                )}
            </ModalShell>
        </Suspense>
    )
}

function WordsForm({ lesson, language, target, onClose }: Omit<Props, "open"> & { target: ContentLanguageT }) {
    const { t } = useTranslation("languages")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const invalidate = useOwnCoursesCache()
    const { data, isPending, isError, refetch } = useWordTranslations(lesson.id, target)
    const words = useMemo(() => lessonWords(lesson.text, language), [lesson.text, language])
    const saved = useMemo(() => new Map(data?.map((item) => [item.word, item])), [data])
    // only what was changed here
    const [changes, setChanges] = useState<ReadonlyMap<string, WordTranslationT>>(new Map())

    const current = (word: string): WordTranslationT => changes.get(word) ?? saved.get(word) ?? { word, translation: "", only_here: false }
    const change = (word: string, patch: Partial<WordTranslationT>) =>
        setChanges((old) => new Map(old).set(word, { ...current(word), ...patch }))

    const changed = [...changes.values()].filter((item) => {
        const old = saved.get(item.word)
        return item.translation.trim() !== (old?.translation ?? "") || (!!item.translation.trim() && item.only_here !== (old?.only_here ?? false))
    })
    const missing = words.filter((word) => !current(word).translation.trim())

    const translate = useMutation({
        mutationFn: () => translateWords(missing, (text) => translateWith(WORDS_TRANSLATOR, { text, from: language, to: target })),
        onSuccess: (found) => setChanges((old) => {
            const next = new Map(old)
            for (const [word, translation] of found) next.set(word, { word, translation: translation.slice(0, 500), only_here: false })
            return next
        }),
        onError: handleError,
    })
    const save = useMutation({
        mutationFn: () => saveWordTranslations(lesson.id, target, changed, token),
        onSuccess: async () => { await invalidate(); onClose() },
        onError: handleError,
    })
    const busy = translate.isPending || save.isPending
    useModalBusy(save.isPending)

    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (changed.length && !busy) save.mutate()
    }

    if (isPending) return <div className="flex flex-col gap-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
    if (isError) return <Button type="button" variant="secondary" className="self-center" onClick={() => refetch()}>{t("retry")}</Button>

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="text-sm text-muted-foreground">{t("words_missing", { missing: missing.length, total: words.length })}</p>
                <Button type="button" variant="outline" size="sm" className="gap-1.5" disabled={busy || missing.length === 0} onClick={() => translate.mutate()}>
                    <RiTranslate2 aria-hidden /> {t(translate.isPending ? "translating" : "words_translate_missing")}
                </Button>
            </div>
            <ul className="flex flex-col divide-y divide-border">
                {words.map((word) => {
                    const item = current(word)
                    return (
                        <li key={word} className="grid grid-cols-[minmax(5rem,1fr)_2fr] items-center gap-x-3 gap-y-1 py-2 sm:grid-cols-[minmax(6rem,1fr)_2fr_auto]">
                            <span lang={language} dir={textDirection(language)} className="break-words font-medium">{word}</span>
                            <Input
                                lang={target}
                                dir={textDirection(target)}
                                value={item.translation}
                                maxLength={500}
                                disabled={busy}
                                aria-label={`${t("words_translation_of")} ${word}`}
                                onChange={(e) => change(word, { translation: e.target.value })}
                            />
                            <label className="col-start-2 flex items-center gap-1.5 text-xs text-muted-foreground sm:col-start-auto">
                                <input
                                    type="checkbox"
                                    className="size-4 w-4"
                                    checked={item.only_here}
                                    disabled={busy || !item.translation.trim()}
                                    onChange={(e) => change(word, { only_here: e.target.checked })}
                                />
                                {t("words_only_here")}
                            </label>
                        </li>
                    )
                })}
            </ul>
            <div className="sticky bottom-0 flex gap-2 bg-background py-2">
                <Button type="submit" disabled={busy || changed.length === 0}>{t("own_save")}</Button>
                <Button type="button" variant="outline" onClick={onClose}>{t("own_cancel")}</Button>
            </div>
        </form>
    )
}
