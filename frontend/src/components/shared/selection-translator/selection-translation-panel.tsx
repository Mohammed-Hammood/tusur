"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiCheckLine, RiFileCopyLine, RiLoader4Line, RiTranslate2 } from "react-icons/ri"
import { Button } from "@/components/shared/shadcn-ui"
import { LanguageSelect, isContentLanguage, languageDir, type ContentLanguageT } from "@/components/shared/language-select"
import { useTextTranslation } from "@/components/shared/translator"
import { TRANSLATION_MAX_LENGTH } from "@/shared/constants/translator"
import type { TranslatorT } from "@/shared/types"

const COPIED_MS = 1500

type Props = {
    text: string
    /** Language codes: the language of the selected text and the one to translate it to. */
    from: string
    to: string
    provider: TranslatorT
    /** Adds a language select, so the visitor can change the target here. */
    onTargetChange?: (language: ContentLanguageT) => void
}

/** The translation of the selected text, with the target language, a copy button and the translator's name. */
export function SelectionTranslationPanel({ text, from, to, provider, onTargetChange }: Props) {
    const { t } = useTranslation("common")
    const [copied, setCopied] = useState(false)
    const tooLong = text.length > TRANSLATION_MAX_LENGTH
    const sameLanguage = from === to
    // kept in memory only: selections can be long and rarely come back
    const { data, isPending, isError, refetch } = useTextTranslation({ text, from, to, provider, enabled: !tooLong && !sameLanguage, persist: false })

    const copy = () => {
        if (!data) return
        navigator.clipboard?.writeText(data).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), COPIED_MS)
        }).catch(() => {})
    }

    return (
        <div className="flex flex-col gap-2 text-sm">
            {onTargetChange && isContentLanguage(to) && (
                <LanguageSelect value={to} onChange={(language) => onTargetChange(language as ContentLanguageT)} className="h-8 text-xs" aria-label={t("selection_translate_to")} />
            )}

            <div role="status" className="flex flex-col gap-1.5">
                {tooLong ? (
                    <p className="text-muted-foreground">{t("selection_too_long", { count: TRANSLATION_MAX_LENGTH })}</p>
                ) : sameLanguage ? (
                    <p className="text-muted-foreground">{t("selection_same_language")}</p>
                ) : isPending ? (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <RiLoader4Line className="animate-spin" aria-hidden /> {t("selection_translating")}
                    </span>
                ) : isError ? (
                    <button type="button" onClick={() => refetch()} className="self-start bg-transparent p-0 text-start text-muted-foreground underline">
                        {t("selection_translation_failed")}
                    </button>
                ) : (
                    <>
                        <p lang={to} dir={languageDir(to)} className="max-h-60 overflow-y-auto whitespace-pre-wrap wrap-break-word leading-relaxed">{data}</p>
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                                <RiTranslate2 aria-hidden /> {t("selection_translated_with", { translator: t(`translator_${provider}`) })}
                            </span>
                            <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={copy}>
                                {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                                {t(copied ? "selection_copied" : "selection_copy")}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
