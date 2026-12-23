"use client"
import { useTranslation } from "react-i18next"
import { RiLoader4Line } from "react-icons/ri"
import { useTextTranslation } from "@/components/shared/translator"
import { useReaderStore } from "../store"
import { TranslatorT } from "@/shared/types"
import { LuExternalLink } from "react-icons/lu";

type Props = { text: string; from: string }

/** Translation of a sentence (with the translator of the settings), under it, in the language of the settings (default: the interface language) and its direction. Mounted only while it is shown. */
export function SentenceTranslation({ text, from }: Props) {
    const { t, i18n } = useTranslation("languages")
    const translateTo = useReaderStore((state) => state.settings.translateTo)
    const to = translateTo ?? i18n.language
    const provider = useReaderStore((state) => state.settings.translator)
    const { data, isPending, isError, refetch } = useTextTranslation({ text, from, to, provider, enabled: true })

    const providerURL: Record<TranslatorT, string> = {
        google: `https://translate.google.com/?sl=${from}&tl=${to}&text=${text}&op=translate`,
        mymemory: `https://mymemory.translated.net/${to}/${from}/${to}/${text}/`,
        deepl: `https://www.deepl.com/${to}/translator/`,
    }
    return (
        <span lang={to} dir={i18n.dir(to)} role="status" className="my-1 block rounded-md border-s-2 border-highlight/50 bg-muted/60 px-2 py-1 leading-relaxed text-muted-foreground text-[0.85em]!">
            {isPending ? (
                <span className="inline-flex items-center gap-1.5"><RiLoader4Line className="animate-spin" aria-hidden /> {t("translating")}</span>
            ) : isError ? (
                <button type="button" onClick={() => refetch()} className="inline bg-transparent p-0 text-[length:inherit] text-inherit underline">
                    {t("translation_failed")}
                </button>
            ) : (
                <>{data} <span className="opacity-70 text-[0.8em]!">· {t(`translator_${provider}`)}</span></>
            )}
            <a href={providerURL[provider]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mx-1">
                <LuExternalLink aria-hidden className="text-[0.9em]!" />
            </a>
        </span>
    )
}
