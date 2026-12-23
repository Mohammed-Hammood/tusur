import { HADITH_PAGE_SIZE } from "../constants"
import type { BookSummaryT, GradingT, HadithPageT, HadithT, TraditionT } from "../types"

/** The shapes of backend/hadith (snake_case), turned here into the app's own types. */
export type ApiBookT = {
    key: string
    title: string
    title_ar: string
    tradition: TraditionT
    compiler: string
    license: string
    hadith_count: number
    graded_count: number
    scholars: string[]
    sections: { id: string; title: string; count: number }[]
    /** Its hadith translated into each language the admins add (missing in answers from before the field existed). */
    translated?: Partial<Record<"fa" | "es" | "ru", number>>
}

export type ApiHadithT = {
    id: string
    book: string
    book_title: string
    book_title_ar: string
    tradition: TraditionT
    compiler: string
    number: string
    reference: string
    section: string
    section_title: string
    arabic: string
    english: string
    /** Empty strings until the admin adds them (older answers may not have them). */
    persian?: string
    spanish?: string
    russian?: string
    narrator: string
    gradings: GradingT[]
    /** Missing in answers from before the field existed. */
    edited?: string[]
}

export type ApiListT<T> = { items: T[]; count: number }

export type ApiHadithWithNeighboursT = {
    book: ApiBookT
    hadith: ApiHadithT
    previous: ApiHadithT | null
    next: ApiHadithT | null
}

export const toBook = (book: ApiBookT): BookSummaryT => ({
    key: book.key,
    title: book.title,
    titleAr: book.title_ar,
    tradition: book.tradition,
    compiler: book.compiler,
    license: book.license,
    count: book.hadith_count,
    gradedCount: book.graded_count,
    scholars: book.scholars,
    sections: book.sections,
    translated: book.translated ?? {},
})

export const toHadith = (hadith: ApiHadithT): HadithT => ({
    id: hadith.id,
    bookKey: hadith.book,
    bookTitle: hadith.book_title,
    bookTitleAr: hadith.book_title_ar,
    tradition: hadith.tradition,
    compiler: hadith.compiler,
    number: hadith.number,
    reference: hadith.reference,
    sectionId: hadith.section,
    sectionTitle: hadith.section_title,
    arabic: hadith.arabic,
    english: hadith.english,
    persian: hadith.persian ?? "",
    spanish: hadith.spanish ?? "",
    russian: hadith.russian ?? "",
    narrator: hadith.narrator,
    gradings: hadith.gradings,
    edited: hadith.edited ?? [],
})

/** `page` counts from 0 in the app, from 1 in the API; `size`: hadith in one page. */
export const toPage = (list: ApiListT<ApiHadithT>, page: number, size = HADITH_PAGE_SIZE): HadithPageT => ({
    items: list.items.map(toHadith),
    total: list.count,
    page,
    hasMore: (page + 1) * size < list.count,
})
