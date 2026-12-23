import "@fontsource/amiri/arabic-400.css"
import { initTranslations } from "@/shared/i18n"
import type { Metadata } from "next"
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider"
import { pageAlternates } from "@/shared/lib/site-url"
import { AppRoutes } from "@/shared/routes"

// "hadith" first: it is the default namespace, so t("page_title") reads hadith.json and anything missing
// there falls back to common.json. "hadith-books" and "hadith-chapters" hold the translated titles of every book
// and of its chapters.
const NAMESPACES = ["hadith", "hadith-books", "hadith-chapters", "common"]

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The hadith app's title and description in the page's language, and its own addresses (a hadith's page sets its own). */
export async function generateMetadata(props: Pick<Props, "params">): Promise<Metadata> {
    const { locale } = (await props.params) as { locale: LocaleT }
    const { t } = await initTranslations(locale, ["hadith", "common"])
    return {
        // a plain title here would stop the site's "%s | World Of Technology" from reaching the pages below
        title: { default: t("page_title"), template: `%s | ${t("site_title", { ns: "common" })}` },
        description: t("page_description"),
        alternates: pageAlternates(locale, AppRoutes.hadith),
    }
}

export default async function HadithLayout(props: Props) {
    const params = (await props.params) as { locale: LocaleT }
    const { locale } = params
    const { children } = props

    const { resources } = await initTranslations(locale, NAMESPACES)

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {children}
        </TranslationsProvider>
    )
}
