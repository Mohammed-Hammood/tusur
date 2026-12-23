"use client"
import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiCloseLine, RiFilter3Line, RiSearchLine } from "react-icons/ri"
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import { ALL_SECTIONS, HADITH_ORDERS, LEVEL_FILTERS, TRADITION_FILTERS, TRANSLATION_NAME } from "../constants"
import { useBooks, useBookTitle, useSectionTitle } from "../hooks"
import { translationLanguage, translationProgress } from "../lib/translation"
import { useHadithStore, useHadithViewStore } from "../store"
import type { BookSummaryT, HadithOrderT, LevelFilterT, TraditionFilterT, TranslationLanguageT } from "../types"

type Props = {
    /** Hadith that match the applied filters. */
    count: number
}

/** The filters as chosen in the card. They reach the list only when the user presses "Search" (the grade and the order apply at once). */
type DraftT = {
    query: string
    /** The search reads every book (of the tradition) instead of the chosen one; no chapter then. */
    allBooks: boolean
    traditionFilter: TraditionFilterT
    bookKey: string
    sectionId: string
    /** Only the hadith that have this translation; empty: every hadith. */
    translated: TranslationLanguageT | ""
    /** Type "Saved": the saved hadith instead of the book (the other filters do not apply to them). */
    saved: boolean
}

/**
 * Type (all or saved), search (in the book or in every book), tradition, book, chapter, grade and order. The grade and the order apply at once;
 * the other changes stay in the card until "Search" (or Enter in the search box);
 * the chips and "Reset filters" act on the applied filters at once. The tradition, the book and the grade are saved on this device.
 */
export function HadithFiltersCard({ count }: Props) {
    const { t } = useTranslation("hadith")
    const { bookKey, traditionFilter, level, setBook, setTraditionFilter, setLevel, resetFilters } = useHadithStore()
    const { query, allBooks, translated, narrator, sectionId, order, savedOnly, setQuery, setAllBooks, setTranslated, setNarrator, setSectionId, setOrder, setSavedOnly } = useHadithViewStore()
    const { data: books = [] } = useBooks()
    const sectionTitle = useSectionTitle()

    const applied: DraftT = { query, allBooks, traditionFilter, bookKey, sectionId, translated, saved: savedOnly }
    const book = books.find((item) => item.key === bookKey)
    const titleOfSection = (owner: BookSummaryT | undefined, section: { id: string; title: string }) =>
        (owner && sectionTitle(owner.key, section)) || t("section_unnamed")

    const apply = (draft: DraftT) => {
        setQuery(draft.query.trim())
        setAllBooks(draft.allBooks)
        setTraditionFilter(draft.traditionFilter)
        setBook(draft.bookKey)
        setSectionId(draft.sectionId)
        setTranslated(draft.translated)
        setSavedOnly(draft.saved)
    }

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (savedOnly) chips.push({ key: "saved", label: t("type_saved"), clear: () => setSavedOnly(false) })
    if (allBooks) chips.push({ key: "all-books", label: t("all_books"), clear: () => setAllBooks(false) })
    if (query) chips.push({ key: "query", label: `“${query}”`, clear: () => setQuery("") })
    if (traditionFilter !== "all") chips.push({ key: "tradition", label: t(`tradition_${traditionFilter}`), clear: () => setTraditionFilter("all") })
    if (level !== "all") chips.push({ key: "level", label: t(`level_${level}`), clear: () => setLevel("all") })
    if (narrator) chips.push({ key: "narrator", label: t("chip_narrator", { narrator }), clear: () => setNarrator("") })
    if (translated) chips.push({ key: "translated", label: t("chip_translated", { language: TRANSLATION_NAME[translated] }), clear: () => setTranslated("") })
    if (order !== "book") chips.push({ key: "order", label: t(`order_${order}`), clear: () => setOrder("book") })
    if (sectionId && !allBooks) {
        const section = book?.sections.find((item) => item.id === sectionId)
        chips.push({ key: "section", label: section ? titleOfSection(book, section) : t("section_unnamed"), clear: () => setSectionId("") })
    }

    const reset = () => {
        setQuery("")
        setAllBooks(false)
        setTranslated("")
        setNarrator("")
        setSectionId("")
        setOrder("book")
        setSavedOnly(false)
        resetFilters()
    }

    return (
        <CollapsibleSideCard title={<span className="flex items-center gap-2"><RiFilter3Line aria-hidden /> {t("filters_title")}</span>} label={t("filters_title")}>
            {!savedOnly && <p className="text-sm font-medium">{t("hadith_count", { count })}</p>}

            {/* A new form whenever the applied filters change (a chip, a reset, the saved data being read): it starts from them. */}
            <FiltersForm key={JSON.stringify(applied)} applied={applied} books={books} titleOfSection={titleOfSection} onSearch={apply} canReset={chips.length > 0} onReset={reset} />

            {chips.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label={t("active_filters")}>
                    {chips.map(({ key, label, clear }) => (
                        <li key={key}>
                            <button
                                type="button"
                                onClick={clear}
                                aria-label={t("remove_filter", { filter: label })}
                                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
                            >
                                <span>{label}</span>
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </CollapsibleSideCard>
    )
}

type FiltersFormProps = {
    applied: DraftT
    books: BookSummaryT[]
    titleOfSection: (owner: BookSummaryT | undefined, section: { id: string; title: string }) => string
    onSearch: (draft: DraftT) => void
    canReset: boolean
    onReset: () => void
}

function FiltersForm({ applied, books, titleOfSection, onSearch, canReset, onReset }: FiltersFormProps) {
    const { t, i18n } = useTranslation("hadith")
    // "Translated only" reads the translation the reader shows (the settings card); none while it is off, unless already chosen
    const readerLanguage = translationLanguage(useHadithStore((state) => state.translation), i18n.language)
    const bookTitle = useBookTitle()
    const [draft, setDraft] = useState<DraftT>(applied)
    // the grade and the order apply at once (the list follows them; the other changes wait for "Search")
    const level = useHadithStore((state) => state.level)
    const setLevel = useHadithStore((state) => state.setLevel)
    const order = useHadithViewStore((state) => state.order)
    const setOrder = useHadithViewStore((state) => state.setOrder)

    const visibleBooks = books.filter((item) => draft.traditionFilter === "all" || item.tradition === draft.traditionFilter)
    const book = books.find((item) => item.key === draft.bookKey)
    const changed = (Object.keys(applied) as (keyof DraftT)[]).some((key) => draft[key] !== applied[key])

    const chooseBook = (bookKey: string) => setDraft((current) => ({ ...current, bookKey, sectionId: "" }))

    /** The book stays when it belongs to the tradition; otherwise the first book of the tradition is chosen. */
    const chooseTradition = (traditionFilter: TraditionFilterT) => {
        const first = books.find((item) => item.tradition === traditionFilter)
        const keepBook = traditionFilter === "all" || !book || book.tradition === traditionFilter || !first
        setDraft((current) => ({ ...current, traditionFilter, ...(keepBook ? {} : { bookKey: first.key, sectionId: "" }) }))
    }

    const submit = (event: FormEvent) => {
        event.preventDefault()
        onSearch(draft)
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-type">{t("type_label")}</Label>
                <Select dir={i18n.dir()} value={draft.saved ? "saved" : "all"} onValueChange={(value) => setDraft((current) => ({ ...current, saved: value === "saved" }))}>
                    <SelectTrigger id="hadith-type" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t("type_all")}</SelectItem>
                        <SelectItem value="saved">{t("type_saved")}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* the saved hadith are listed as they are: the other filters wait until the type is "All" again */}
            <fieldset disabled={draft.saved} className="flex min-w-0 flex-col gap-4 disabled:opacity-50">
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-search">{t("search_label")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="hadith-search"
                        type="search"
                        value={draft.query}
                        onChange={(event) => setDraft((current) => ({ ...current, query: event.target.value }))}
                        placeholder={t("search_placeholder")}
                        className="ps-8"
                    />
                </div>
                <div className="flex items-center gap-2 pt-1">
                    <Switch
                        id="hadith-all-books"
                        checked={draft.allBooks}
                        onCheckedChange={(checked) => setDraft((current) => ({ ...current, allBooks: checked }))}
                    />
                    <Label htmlFor="hadith-all-books" className="font-normal">{t("search_all_books")}</Label>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <span id="hadith-tradition" className="text-sm font-medium">{t("tradition_label")}</span>
                <Tabs dir={i18n.dir()} value={draft.traditionFilter} onValueChange={(value) => chooseTradition(value as TraditionFilterT)}>
                    <TabsList aria-labelledby="hadith-tradition" className="grid w-full grid-cols-3">
                        {TRADITION_FILTERS.map((value) => <TabsTrigger key={value} value={value}>{t(`tradition_${value}`)}</TabsTrigger>)}
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-book">{t("book_label")}</Label>
                <Select dir={i18n.dir()} value={book ? draft.bookKey : undefined} onValueChange={chooseBook} disabled={visibleBooks.length === 0 || draft.allBooks}>
                    <SelectTrigger id="hadith-book" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {visibleBooks.map((item) => {
                            // how much of the book has the reader's translation: "42/7580"
                            const progress = translationProgress(item, readerLanguage)
                            return (
                                <SelectItem key={item.key} value={item.key}>
                                    {bookTitle(item)}
                                    {progress && (
                                        <span className="ms-2 text-xs tabular-nums text-muted-foreground" title={t("translation_progress", { language: TRANSLATION_NAME[readerLanguage!] })}>
                                            <bdi dir="ltr">{progress}</bdi>
                                        </span>
                                    )}
                                </SelectItem>
                            )
                        })}
                    </SelectContent>
                </Select>
                {book && !draft.allBooks && (
                    <Link href={AppRoutes.hadith_book(book.key)} className="self-start text-xs text-muted-foreground hover:text-highlight hover:underline">
                        {t("book_contents_link")}
                    </Link>
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-section">{t("section_label")}</Label>
                <Select
                    dir={i18n.dir()}
                    value={draft.sectionId || ALL_SECTIONS}
                    onValueChange={(value) => setDraft((current) => ({ ...current, sectionId: value === ALL_SECTIONS ? "" : value }))}
                    disabled={!book || draft.allBooks}
                >
                    <SelectTrigger id="hadith-section" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-80">
                        <SelectItem value={ALL_SECTIONS}>{t("section_all")}</SelectItem>
                        {book?.sections.map((section) => <SelectItem key={section.id} value={section.id}>{titleOfSection(book, section)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-level">{t("level_label")}</Label>
                <Select dir={i18n.dir()} value={level} onValueChange={(value) => setLevel(value as LevelFilterT)}>
                    <SelectTrigger id="hadith-level" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {LEVEL_FILTERS.map((value) => <SelectItem key={value} value={value}>{t(`level_${value}`)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            {(draft.translated || readerLanguage) && (
                <div className="flex items-center gap-2">
                    <Switch
                        id="hadith-translated"
                        checked={Boolean(draft.translated)}
                        onCheckedChange={(checked) => setDraft((current) => ({ ...current, translated: checked ? (readerLanguage ?? current.translated) : "" }))}
                    />
                    <Label htmlFor="hadith-translated" className="font-normal">
                        {t("translated_only", { language: TRANSLATION_NAME[(draft.translated || readerLanguage) as TranslationLanguageT] })}
                    </Label>
                </div>
            )}

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="hadith-order">{t("order_label")}</Label>
                <Select dir={i18n.dir()} value={order} onValueChange={(value) => setOrder(value as HadithOrderT)}>
                    <SelectTrigger id="hadith-order" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {HADITH_ORDERS.map((value) => <SelectItem key={value} value={value}>{t(`order_${value}`)}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            </fieldset>

            <div className="flex flex-col gap-1.5">
                <div className="flex gap-2">
                    <Button type="submit" className="flex-1 gap-2">
                        <RiSearchLine className="size-4" aria-hidden />{t("action_search")}
                    </Button>
                    <Button type="button" variant="outline" className="flex-1" disabled={!canReset} onClick={onReset}>{t("reset_filters")}</Button>
                </div>
                {changed && <p role="status" className="text-xs text-muted-foreground">{t("search_pending")}</p>}
            </div>
        </form>
    )
}
