"use client"
import { useTranslation } from "react-i18next"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { RiCheckLine, RiLoader4Line, RiSave3Line, RiTranslate2 } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { useTextTranslation } from "@/components/shared/translator"
import { toast } from "react-toastify"
import { languageDir, languageLabelKey, toLanguageCode } from "@/components/shared/language-select"
import { ApiError } from "@/shared/api/request"
import type { QuoteTranslationT, QuoteTypes, TranslatorT } from "@/shared/types"
import { saveQuoteTranslation } from "../actions"

type Props = {
    text: string
    /** The quote's description, translated too when it has one. */
    description?: string
    /** Language codes: the quote's own language and the one picked on the card. */
    from: string
    to: string
    provider: TranslatorT
    /** The translation saved with the quote in that language (written by hand): shown as it is, nothing is requested. */
    saved?: QuoteTranslationT
    /** Admins: the quote, to save the machine translation with it (its translation in `to`). */
    quoteToCopy?: QuoteTypes
}

/** The translation of a quote and its description, under the buttons of its card. Mounted only while another language than the quote's is picked. */
export function QuoteTranslation({ text, description, from, to, provider, saved, quoteToCopy }: Props) {
    const { t, i18n } = useTranslation()
    // quotes can be long: kept in memory only, so they do not push the lesson sentences out of the device cache
    const quote = useTextTranslation({ text, from, to, provider, enabled: !saved, persist: false })
    const details = useTextTranslation({ text: description ?? "", from, to, provider, enabled: !saved && !!description, persist: false })

    const translatedText = saved?.text ?? quote.data
    const translatedDescription = saved ? saved.description : description ? details.data : ""
    const isPending = !saved && (quote.isPending || (!!description && details.isPending))
    const isError = !saved && (quote.isError || (!!description && details.isError))
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()
    // Saves the machine translation on the quote itself (its translation in `to`), the other translations stay
    const copy = useMutation({
        mutationKey: ["quotes", "save-translation"],
        mutationFn: () => saveQuoteTranslation(quoteToCopy!, { language: to, text: translatedText ?? "", description: translatedDescription ?? "" }, token),
        retry: 0,
        // the card shows it as the saved translation
        onSuccess: () => queryClient.invalidateQueries({ predicate: ({ queryKey }) => typeof queryKey[0] === "string" && /\/quotes(\?|$)/.test(queryKey[0]) }),
        // that text is already a quote in that language: the admin is told, nothing is saved
        onError: (error) => {
            const existing = error instanceof ApiError && error.status === 409
                ? (error.body as { existing?: { id: number; language: string } } | undefined)?.existing
                : undefined
            if (!existing) return handleError(error)
            const code = toLanguageCode(existing.language)
            const language = code ? t(languageLabelKey(code), { ns: "common" }) : existing.language
            toast.warning(t("quote_translation_exists", { language }), { position: "top-center", rtl: i18n.dir() === "rtl" })
        },
    })
    const saveLabel = t(copy.isSuccess ? "quote_translation_copied" : "quote_translation_copy_title")

    const retry = () => { if (quote.isError) quote.refetch(); if (description && details.isError) details.refetch() }

    return (
        <div role="status" className="mx-2 mb-2 flex flex-col gap-2 rounded-md border-s-2 border-primary/40 bg-muted/60 p-2 text-sm">
            {isPending ? (
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <RiLoader4Line className="animate-spin" aria-hidden /> {t("quote_translating")}
                </span>
            ) : isError ? (
                <button type="button" onClick={retry} className="self-start bg-transparent p-0 text-start text-muted-foreground underline">
                    {t("quote_translation_failed")}
                </button>
            ) : (
                <>
                    <p lang={to} dir={languageDir(to)} className="whitespace-pre-wrap wrap-break-word leading-relaxed">{translatedText}</p>
                    {translatedDescription && (
                        <div className="flex flex-col gap-0.5 border-t border-border pt-2">
                            <span className="text-xs text-muted-foreground">{t("description")}</span>
                            <p lang={to} dir={languageDir(to)} className="whitespace-pre-wrap wrap-break-word">{translatedDescription}</p>
                        </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <RiTranslate2 aria-hidden /> {saved ? t("quote_translation_saved") : t("quote_translated_with", { translator: t(`translator_${provider}`, { ns: "common" }) })}
                        </span>
                        {!saved && quoteToCopy && translatedText && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1 px-2 text-xs"
                                onClick={() => copy.mutate()}
                                disabled={copy.isPending || copy.isSuccess}
                                aria-busy={copy.isPending}
                                title={saveLabel}
                                aria-label={saveLabel}
                            >
                                {copy.isPending ? <RiLoader4Line className="animate-spin" aria-hidden /> : copy.isSuccess ? <RiCheckLine aria-hidden /> : <RiSave3Line aria-hidden />}
                                {t(copy.isSuccess ? "quote_translation_copy_done" : "quote_translation_copy")}
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
