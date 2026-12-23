import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import { newsQueryKey } from "@/components/news";
import { PREFETCH_TIMEOUT_MS } from "@/components/news/constants";
import { fetchNewsByLanguage } from "@/components/news/lib/fetch-feeds";
import { initTranslations } from "@/shared/i18n";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";

// "news" first: it is the default namespace; "apps" for the title card, "common" for the shared UI.
const NAMESPACES = ["news", "apps", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: Pick<Props, "params">): Promise<Metadata> {
    return appMetadata((await props.params).locale, AppRoutes.news);
}

/**
 * The news of the site language, with the same key as the client uses, so the page is sent with its articles.
 * (The server cannot call its own relative /api/news URL, so it reads the feeds directly: Next keeps their answers.)
 * It waits at most PREFETCH_TIMEOUT_MS; without them, the browser asks for the news itself.
 */
async function prefetchNews(queryClient: QueryClient, locale: LocaleT) {
    const prefetch = queryClient.prefetchQuery({
        queryKey: newsQueryKey(locale),
        queryFn: async () => {
            const news = await fetchNewsByLanguage(locale);
            // like the API route (502): no article is an error, not an empty answer to keep
            if (news.articles.length === 0) throw new Error("no_sources_available");
            return news;
        },
    });
    await Promise.race([prefetch, new Promise((resolve) => setTimeout(resolve, PREFETCH_TIMEOUT_MS))]);
}

export default async function NewsLayout(props: Props) {
    // the middleware only lets the supported locales through
    const { locale } = (await props.params) as { locale: LocaleT };
    const queryClient = new QueryClient();

    const [{ resources }] = await Promise.all([initTranslations(locale, NAMESPACES), prefetchNews(queryClient, locale)]);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {/* only finished queries are sent: one still waiting is left to the browser */}
            <HydrationBoundary state={dehydrate(queryClient)}>
                {props.children}
            </HydrationBoundary>
        </TranslationsProvider>
    );
}
