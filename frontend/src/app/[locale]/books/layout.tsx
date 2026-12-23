import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Endpoints } from "@/shared/constants";
import { initTranslations } from "@/shared/i18n";
import { DefaultBooksFilters } from "@/components/books";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import { getBooksList } from "@/app/api/books/providers";
import type { Metadata } from "next";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

// "book" first: it is the default namespace, so t("page_title") reads book.json
// and anything missing there falls back to common.json.
const NAMESPACES = ["book", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The books page's title and description in the page's language, and its own address (a book's page sets its own). */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale } = (await props.params) as { locale: LocaleT };
    const { t } = await initTranslations(locale, ["book", "common"]);
    return {
        // a plain title here would stop the site's "%s | World Of Technology" from reaching the pages below
        title: { default: t("page_title"), template: `%s | ${t("site_title", { ns: "common" })}` },
        description: t("page_description"),
        alternates: pageAlternates(locale, AppRoutes.books),
    };
}

export default async function BooksLayout(props: Props) {
    // the middleware only lets the supported locales through
    const params = (await props.params) as { locale: LocaleT };

    const {
        locale
    } = params;

    const {
        children
    } = props;

    // The same key as the client uses, so the first page of the default library is already in the cache.
    // (The server cannot call its own relative /api/books URL, so it asks the libraries directly:
    // Next keeps their answers, see providers.ts.)
    const url = Endpoints.booksList(DefaultBooksFilters);
    const queryClient = new QueryClient()

    await queryClient.prefetchQuery({
        queryKey: [url],
        queryFn: () => getBooksList(DefaultBooksFilters),
    })

    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            <HydrationBoundary state={dehydrate(queryClient)}>
                {children}
            </HydrationBoundary>
        </TranslationsProvider>
    );
}