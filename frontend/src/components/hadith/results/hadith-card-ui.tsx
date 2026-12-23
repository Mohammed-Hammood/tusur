"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBookmarkFill, RiBookmarkLine, RiCheckLine, RiEditLine, RiFileCopyLine, RiImageLine, RiShareLine, RiStopFill, RiVolumeUpLine } from "react-icons/ri"
import { languageLabelKey } from "@/components/shared/language-select"
import { speak, stopSpeaking } from "@/components/languages/lib/speech"
import { useAuth } from "@/components/shared/hooks"
import { ShareImageModal, SocialShareModal } from "@/components/shared/modals"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { Badge, Button } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import { localizedPath } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"
import { useShallow } from "zustand/react/shallow"
import { HADITH_LONG_TEXT_LENGTH } from "../constants"
import { useBookTitle, useSavedHadith, useSectionTitle } from "../hooks"
import { formatHadithText } from "../lib/format-hadith-text"
import { findIsnad } from "../lib/isnad"
import { hadithListUrl } from "../lib/url-filters"
import { hadithCardStyle } from "../lib/reading-style"
import { pickTranslation } from "../lib/translation"
import { useHadithStore, useHadithViewStore } from "../store"
import type { HadithT } from "../types"
import { EditHadithModal } from "../modals/edit-hadith-modal"
import { HadithGradePanel } from "./grade-panel-ui"
import { HighlightedText } from "./highlighted-text"
import { HadithNote } from "./hadith-note-ui"

type Props = {
    hadith: HadithT
    /** The book and number link to the hadith's own page (not on that page itself). */
    linkToPage?: boolean
    /** The words of the search (normalized, `searchTerms`), marked in the texts. */
    highlight?: string[]
}

const NO_TERMS: string[] = []

/** One hadith: the Arabic text, the English translation, where it is from, and the scholars' grading. */
export function HadithCard({ hadith: given, linkToPage = true, highlight = NO_TERMS }: Props) {
    const { isAdmin } = useAuth()
    const [isEditOpen, setEditOpen] = useState(false)
    // the hadith as an admin just saved it (the hadith of a server-rendered page is not read again)
    const [corrected, setCorrected] = useState<HadithT | null>(null)
    const hadith = corrected ?? given
    const { t, i18n } = useTranslation("hadith")
    const { t: tc } = useTranslation("common")
    const bookTitle = useBookTitle()
    const sectionTitle = useSectionTitle()
    const translationSetting = useHadithStore((state) => state.translation)
    const reading = useHadithStore(useShallow(({ fontSize, lineHeight, fontFamily, backgroundColor }) => ({ fontSize, lineHeight, fontFamily, backgroundColor })))
    const savedHadith = useSavedHadith()
    const saved = savedHadith.isSaved(hadith.id)
    const [expanded, setExpanded] = useState(false)
    const [copied, setCopied] = useState(false)
    const [isShareOpen, setShareOpen] = useState(false)
    const [isImageOpen, setImageOpen] = useState(false)
    // the Arabic read aloud (one text at a time on the page: another card's reading ends this one, and `onEnd` says so)
    const [listening, setListening] = useState(false)
    const listeningRef = useRef(false)
    useEffect(() => {
        listeningRef.current = listening
    }, [listening])
    // a card that leaves the page while reading stops it
    useEffect(() => () => {
        if (listeningRef.current) stopSpeaking()
    }, [])
    const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    useEffect(() => () => clearTimeout(copiedTimer.current), [])

    const title = bookTitle({ key: hadith.bookKey, title: hadith.bookTitle })
    const chapter = sectionTitle(hadith.bookKey, { id: hadith.sectionId, title: hadith.sectionTitle })
    const number = hadith.reference || hadith.number
    const long = hadith.arabic.length > HADITH_LONG_TEXT_LENGTH
    const translation = pickTranslation(hadith, translationSetting, i18n.language)
    const pagePath = AppRoutes.hadith_item({ book: hadith.bookKey, number: hadith.number })
    // no narrator in the English: the chain at the start of the Arabic, when it is found the usual way
    const isnad = useMemo(() => (hadith.narrator ? null : findIsnad(hadith.arabic)), [hadith.narrator, hadith.arabic])
    const setNarrator = useHadithViewStore((state) => state.setNarrator)
    const setSavedOnly = useHadithViewStore((state) => state.setSavedOnly)
    /** In a list: the list shows this narrator's hadith (the other filters stay; the saved hadith give way to the book). */
    const setBook = useHadithStore((state) => state.setBook)
    const showNarrator = () => {
        setSavedOnly(false)
        // a saved hadith may be of another book: the narrator is looked for in the hadith's book (or in every book)
        if (!useHadithViewStore.getState().allBooks) {
            setBook(hadith.bookKey)
            useHadithViewStore.getState().setSectionId("")
        }
        setNarrator(hadith.narrator)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const listen = () => {
        if (listening) return stopSpeaking()
        setListening(true)
        // Google's Arabic voice through api/tts, long texts in parts; the device's voice when it fails
        speak(hadith.arabic, "ar", { onEnd: () => setListening(false) })
    }

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(formatHadithText(hadith, title, chapter, translation?.text ?? ""))
            setCopied(true)
            clearTimeout(copiedTimer.current)
            copiedTimer.current = setTimeout(() => setCopied(false), 1500)
        } catch {
            // the clipboard is blocked: nothing to show
        }
    }

    /** What the shared image shows: the Arabic, the translation of the card, the source and the page's address. */
    const imageContent = (): ShareImageContentT => ({
        brand: `${t("page_title")} · ${tc("site_title")}`,
        main: hadith.arabic ? { text: hadith.arabic, language: "ar" } : { text: hadith.english, language: "en" },
        secondary: hadith.arabic && translation?.text
            ? { text: translation.text, language: translation.language, note: translation.language === "en" ? "" : t("translation_ai_note") }
            : undefined,
        interfaceRtl: i18n.dir() === "rtl",
        source: [title, chapter, number].filter(Boolean).join(" · "),
        link: `${window.location.host}${localizedPath(i18n.language, pagePath)}`,
    })

    const facts = [
        { key: "book", label: t("field_book"), value: title },
        { key: "chapter", label: t("field_chapter"), value: chapter },
        { key: "number", label: t("field_number"), value: number },
        { key: "compiler", label: t("field_compiler"), value: hadith.compiler },
    ].filter((fact) => fact.value)

    return (
        <article style={hadithCardStyle(reading)} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:p-5">
            <header className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Badge variant="secondary">{t(`tradition_${hadith.tradition}`)}</Badge>
                    {linkToPage ? (
                        <Link href={pagePath} className="text-sm text-muted-foreground hover:text-highlight hover:underline">{title} · {number}</Link>
                    ) : (
                        <span className="text-sm text-muted-foreground">{title} · {number}</span>
                    )}
                </div>
                <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => void savedHadith.toggle(hadith)} aria-pressed={saved} aria-label={t(saved ? "unsave_hadith" : "save_hadith")} title={t(saved ? "unsave_hadith" : "save_hadith")}>
                        {saved ? <RiBookmarkFill className="size-4 text-highlight" aria-hidden /> : <RiBookmarkLine className="size-4" aria-hidden />}
                    </Button>
                    {hadith.arabic && (
                        <Button type="button" variant="ghost" size="icon" onClick={listen} aria-pressed={listening} aria-label={t(listening ? "stop_reading" : "listen_hadith")} title={t(listening ? "stop_reading" : "listen_hadith")}>
                            {listening ? <RiStopFill className="size-4 text-highlight" aria-hidden /> : <RiVolumeUpLine className="size-4" aria-hidden />}
                        </Button>
                    )}
                    <Button type="button" variant="ghost" size="icon" onClick={() => void copy()} aria-label={t("copy_hadith")} title={t("copy_hadith")}>
                        {copied ? <RiCheckLine className="size-4" aria-hidden /> : <RiFileCopyLine className="size-4" aria-hidden />}
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => setShareOpen(true)} aria-label={t("share_hadith")} title={t("share_hadith")}>
                        <RiShareLine className="size-4" aria-hidden />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => setImageOpen(true)} aria-label={tc("share_image")} title={tc("share_image")}>
                        <RiImageLine className="size-4" aria-hidden />
                    </Button>
                    {isAdmin && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => setEditOpen(true)} aria-label={t("edit_hadith")} title={t("edit_hadith")}>
                            <RiEditLine className="size-4" aria-hidden />
                        </Button>
                    )}
                </div>
            </header>

            {hadith.arabic && (
                <div>
                    <p dir="rtl" lang="ar" className={cn("whitespace-pre-line text-start font-(family-name:--hadith-font) text-(length:--hadith-font-size) leading-(--hadith-line-height)", long && !expanded && "line-clamp-6")}>
                        <HighlightedText text={hadith.arabic} terms={highlight} />
                    </p>
                    {long && (
                        <Button type="button" variant="ghost" size="sm" className="mt-1 -ms-2" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
                            {t(expanded ? "show_less" : "show_more")}
                        </Button>
                    )}
                </div>
            )}

            {translation && (translation.text ? (
                <div className="flex flex-col gap-1">
                    <p
                        dir={translation.language === "fa" ? "rtl" : "ltr"}
                        lang={translation.language}
                        className={cn("whitespace-pre-line text-start text-[max(13px,calc(var(--hadith-font-size)*0.75))] leading-[calc(var(--hadith-line-height)*0.8)] text-muted-foreground", long && !expanded && "line-clamp-4")}
                    >
                        <HighlightedText text={translation.text} terms={highlight} />
                    </p>
                    {/* the English comes with the data; the other translations were added with AI help */}
                    {translation.language !== "en" && <p className="text-xs text-muted-foreground/80">{t("translation_ai_note")}</p>}
                </div>
            ) : (
                // only the chosen language is shown: while it is missing, a note says so (no other language instead)
                <p className="text-xs text-muted-foreground/80">{t("translation_missing", { language: t(languageLabelKey(translation.language), { ns: "common" }) })}</p>
            ))}

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {facts.map((fact) => (
                    <div key={fact.key} className="contents">
                        <dt className="text-muted-foreground">{fact.label}</dt>
                        <dd>{fact.value}</dd>
                    </div>
                ))}
                <dt className="text-muted-foreground">{t(isnad ? "field_isnad" : "field_narrator")}</dt>
                <dd>
                    {hadith.narrator ? (
                        // the narrator's other hadith: in a list it filters the list, on a hadith's page it opens the book's list
                        linkToPage ? (
                            <button type="button" onClick={showNarrator} title={t("narrator_filter", { narrator: hadith.narrator })} className="text-start hover:text-highlight hover:underline">
                                {hadith.narrator}
                            </button>
                        ) : (
                            <Link href={hadithListUrl({ book: hadith.bookKey, narrator: hadith.narrator })} title={t("narrator_filter", { narrator: hadith.narrator })} className="hover:text-highlight hover:underline">
                                {hadith.narrator}
                            </Link>
                        )
                    ) : isnad ? (
                        <span className="flex flex-col gap-0.5">
                            <span dir="rtl" lang="ar" className="font-(family-name:--hadith-font) text-[max(14px,calc(var(--hadith-font-size)*0.7))] leading-relaxed">{isnad}</span>
                            <span className="text-xs text-muted-foreground">{t("isnad_note")}</span>
                        </span>
                    ) : (
                        <span className="text-muted-foreground">{t("narrator_not_separate")}</span>
                    )}
                </dd>
            </dl>

            <HadithGradePanel hadith={hadith} />
            {saved && <HadithNote id={hadith.id} />}
            {isAdmin && <EditHadithModal open={isEditOpen} onClose={() => setEditOpen(false)} hadith={hadith} onSaved={setCorrected} />}
            {isImageOpen && (
                <ShareImageModal
                    open
                    onClose={() => setImageOpen(false)}
                    content={imageContent()}
                    shareTitle={`${title} · ${number}`}
                    fileName={`hadith-${hadith.bookKey}-${hadith.number.replace(/[^\w-]+/g, "-")}`}
                    url={`${window.location.origin}${localizedPath(i18n.language, pagePath)}`}
                />
            )}
            <SocialShareModal open={isShareOpen} onClose={() => setShareOpen(false)} item={{ title: `${title} · ${number}`, path: pagePath }} />
        </article>
    )
}
