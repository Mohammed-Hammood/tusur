import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { HadithItemPage } from "@/components/hadith"
import { findHadith } from "@/components/hadith/server/find-hadith"
import { pickTranslation } from "@/components/hadith/lib/translation"
import { initTranslations } from "@/shared/i18n"
import { SITE_URL, localizedPath, pageAlternates } from "@/shared/lib/site-url"
import { Endpoints } from "@/shared/constants"
import { AppRoutes } from "@/shared/routes"

type Props = {
    params: Promise<{ locale: string; book: string; number: string }>
}

const DESCRIPTION_LENGTH = 160

/** A number like "12:3" can reach here still encoded. */
const decode = (value: string): string => {
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

const lookUp = async (props: Props) => {
    const { book, number } = await props.params
    return findHadith(book, decode(number))
}

/** The book title in the page's language (hadith-books.json, as in the app), or the English title of the data. */
const titleIn = async (locale: string, book: { key: string; title: string }) => {
    const { t } = await initTranslations(locale as LocaleT, ["hadith-books"])
    return t(book.key, { defaultValue: book.title })
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale } = await props.params
    const found = await lookUp(props)
    // here as well as in the page: the not-found page then carries `noindex`, so search engines drop the address
    if (!found) notFound()
    const { book, hadith } = found
    // the translation in the page's language, or the Arabic while it has none
    const text = (pickTranslation(hadith, "auto", locale)?.text || hadith.arabic).replace(/\s+/g, " ").trim()
    const title = `${await titleIn(locale, book)} · ${hadith.reference || hadith.number}`
    const description = text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1)}…` : text
    const path = AppRoutes.hadith_item({ book: book.key, number: hadith.number })
    const { t } = await initTranslations(locale as LocaleT, ["common"])
    // the link preview: the hadith drawn by the API (Arabic needs a shaping engine the image generators of Next lack)
    const image = { url: `${Endpoints.hadithItem(book.key, hadith.number)}/image?lang=${locale}`, width: 1200, height: 630, alt: title }
    return {
        title,
        description,
        alternates: pageAlternates(locale, path),
        // all of it: a page's openGraph replaces the root layout's (whose title and address are the home page's)
        openGraph: { type: "article", siteName: t("site_title"), title, description, url: absolute(locale, path), images: [image] },
        twitter: { card: "summary_large_image", title, description, images: [image] },
    }
}

/** An address of the site in the page's language ("/ar/hadith"; no prefix in the default language). */
const absolute = (locale: string, path: string): string => new URL(localizedPath(locale, path), SITE_URL).href

/** The page's place in the site for search engines (schema.org BreadcrumbList): Hadith › the book › the number. */
async function breadcrumbs(locale: string, found: NonNullable<Awaited<ReturnType<typeof lookUp>>>) {
    const { t } = await initTranslations(locale as LocaleT, ["hadith"])
    const { book, hadith } = found
    const trail = [
        { name: t("page_title"), path: AppRoutes.hadith },
        { name: await titleIn(locale, book), path: AppRoutes.hadith_book(book.key) },
        { name: hadith.reference || hadith.number, path: AppRoutes.hadith_item({ book: book.key, number: hadith.number }) },
    ]
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: absolute(locale, item.path),
        })),
    }
}

/** One hadith on its own page, rendered on the server (it can be shared and found by search engines). */
export default async function HadithItemRoute(props: Props) {
    const { locale } = await props.params
    const found = await lookUp(props)
    if (!found) notFound()
    // "<" escaped, so a text can never close the script element
    const jsonLd = JSON.stringify(await breadcrumbs(locale, found)).replace(/</g, "\\u003c")
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
            <HadithItemPage hadith={found.hadith} previous={found.previous} next={found.next} />
        </>
    )
}
