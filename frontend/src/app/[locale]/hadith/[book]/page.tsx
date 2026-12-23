import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { HadithBookPage } from "@/components/hadith"
import { findBook } from "@/components/hadith/server/find-book"
import { initTranslations } from "@/shared/i18n"
import { SITE_URL, localizedPath, pageAlternates } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

type Props = {
    params: Promise<{ locale: string; book: string }>
}

const lookUp = async (props: Props) => findBook((await props.params).book)

export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale } = await props.params
    const book = await lookUp(props)
    // here as well as in the page: the not-found page then carries `noindex`
    if (!book) notFound()
    const { t } = await initTranslations(locale as LocaleT, ["hadith", "hadith-books"])
    const title = t(book.key, { ns: "hadith-books", defaultValue: book.title })
    return {
        title: t("book_page_title", { book: title }),
        description: t("book_page_description", { book: title, count: book.count, chapters: book.sections.length }),
        alternates: pageAlternates(locale, AppRoutes.hadith_book(book.key)),
    }
}

/** The page's place in the site for search engines (schema.org BreadcrumbList): Hadith › the book. */
async function breadcrumbs(locale: string, book: { key: string; title: string }) {
    const { t } = await initTranslations(locale as LocaleT, ["hadith", "hadith-books"])
    const trail = [
        { name: t("page_title"), path: AppRoutes.hadith },
        { name: t(book.key, { ns: "hadith-books", defaultValue: book.title }), path: AppRoutes.hadith_book(book.key) },
    ]
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: new URL(localizedPath(locale, item.path), SITE_URL).href,
        })),
    }
}

/** The contents of one book (its chapters), rendered on the server so search engines find it. */
export default async function HadithBookRoute(props: Props) {
    const { locale } = await props.params
    const book = await lookUp(props)
    if (!book) notFound()
    const jsonLd = JSON.stringify(await breadcrumbs(locale, book)).replace(/</g, "\\u003c")
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
            <HadithBookPage book={book} />
        </>
    )
}
