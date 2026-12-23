import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { fetchArticles as queryFn, DefaultArticlesFilters } from "@/components/articles";
import { Endpoints } from "@/shared/constants";
import { initTranslations } from "@/shared/i18n";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "articles" first: it is the default namespace, so t("share") reads articles.json
// and anything missing there falls back to common.json.
const NAMESPACES = ["articles", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The articles app's title, description and own address (the article pages set their own, see appMetadata). */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale } = await props.params;
    return appMetadata(locale, AppRoutes.articles);
}

export default async function ArticlesLayout(props: Props) {
    // the middleware only lets the supported locales through
    const params = (await props.params) as { locale: LocaleT };

    const {
        locale
    } = params;

    const {
        children
    } = props;

    const url = Endpoints.articles(DefaultArticlesFilters);
    const queryClient = new QueryClient()

    await queryClient.prefetchQuery({
        queryKey: [url],
        queryFn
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