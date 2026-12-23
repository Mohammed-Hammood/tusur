"use client"
import { useTranslation } from "react-i18next"
import { RiBookmarkFill, RiBookmarkLine, RiLoader4Line, RiVolumeUpLine } from "react-icons/ri"
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/components/shared/shadcn-ui"
import { useTextTranslation } from "@/components/shared/translator"
import { cn } from "@/shared/lib"
import { canSpeak, savedWordKey, speak, textDirection } from "../lib"
import { useReaderStore } from "../store"

type Props = {
    text: string
    translation: string
    /** language of the lesson ("es") */
    language: string
    /** the sentence of the word (saved with it as context) */
    sentence: string
    lessonId: number
    lessonTitle: string
}

/**
 * A word of the lesson text. A click shows its translation and a button that saves it to "My words";
 * saved words are highlighted everywhere they appear (in every lesson of the language).
 */
export function WordToken(props: Props) {
    const { text, language } = props
    const { t } = useTranslation("languages")
    const key = savedWordKey(language, text)
    const isSaved = useReaderStore((state) => state.words.some((word) => word.key === key))

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={isSaved ? `${text} (${t("word_saved")})` : undefined}
                    className={cn(
                        "inline w-auto rounded bg-transparent p-0 text-[length:inherit] text-inherit decoration-dotted underline-offset-4",
                        "hover:bg-accent hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent",
                        // saved words stand out: the learner sees what is already being learned
                        isSaved && "bg-highlight/15 underline decoration-highlight/60 decoration-solid",
                    )}
                >
                    {text}
                </button>
            </PopoverTrigger>
            <PopoverContent className="flex w-auto min-w-40 max-w-64 flex-col gap-2 p-3" side="top">
                <WordCard {...props} isSaved={isSaved} />
            </PopoverContent>
        </Popover>
    )
}

/** What a click on a word shows. Mounted only while it is open: a word without a saved translation is translated then. */
function WordCard({ text, translation: saved, language, sentence, lessonId, lessonTitle, isSaved }: Props & { isSaved: boolean }) {
    const { t, i18n } = useTranslation("languages")
    // who reads the word aloud, and who translates it (reader settings)
    const voiceSource = useReaderStore((state) => state.settings.voiceSource)
    const provider = useReaderStore((state) => state.settings.translator)
    const saveWord = useReaderStore((state) => state.saveWord)
    const removeWord = useReaderStore((state) => state.removeWord)

    const enabled = !saved && language !== i18n.language
    const live = useTextTranslation({ text, from: language, to: i18n.language, provider, enabled, persist: false })
    const translation = saved || (enabled && live.data) || ""
    const translating = enabled && live.isFetching
    const key = savedWordKey(language, text)

    return (
        <>
            <div>
                <p className="flex items-center gap-1.5">
                    <span lang={language} dir={textDirection(language)} className="font-semibold">{text}</span>
                    {canSpeak() && (
                        <Button type="button" variant="ghost" size="icon" className="size-7" onClick={() => speak(text, language, { source: voiceSource })} title={t("pronounce")} aria-label={`${t("pronounce")}: ${text}`}>
                            <RiVolumeUpLine aria-hidden />
                        </Button>
                    )}
                </p>
                <p dir={i18n.dir(i18n.language)} role="status" className="text-sm text-muted-foreground">
                    {translating ? (
                        <span className="inline-flex items-center gap-1.5"><RiLoader4Line className="animate-spin" aria-hidden /> {t("translating")}</span>
                    ) : translation ? (
                        <>{translation}{!saved && <span className="text-xs opacity-70"> · {t(`translator_${provider}`)}</span>}</>
                    ) : enabled && live.isError ? (
                        <button type="button" onClick={() => live.refetch()} className="inline w-auto bg-transparent p-0 text-start text-inherit underline">
                            {t("word_translation_failed")}
                        </button>
                    ) : t("no_translation")}
                </p>
            </div>
            <Button
                type="button"
                size="sm"
                variant={isSaved ? "secondary" : "default"}
                className="gap-1.5"
                // saved with its translation: it comes in a moment
                disabled={!isSaved && translating}
                onClick={() =>
                    isSaved
                        ? removeWord(key)
                        : saveWord({ key, lang: language, text, translation, sentence, lessonId, lessonTitle })
                }
            >
                {isSaved ? <RiBookmarkFill aria-hidden /> : <RiBookmarkLine aria-hidden />}
                {t(isSaved ? "word_remove" : "word_save")}
            </Button>
        </>
    )
}
