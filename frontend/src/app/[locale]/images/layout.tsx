import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { fetchImages as queryFn, DefaultImagesFilters } from "@/components/images";
import { Endpoints } from "@/shared/constants";
import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

// "images" first: it is the default namespace, so t("Search") reads images.json
// and anything missing there falls back to common.json.
const NAMESPACES = ["images", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/images");
}

export default async function ImagesLayout(props: Props) {
    // the middleware only lets the supported locales through
    const params = (await props.params) as { locale: LocaleT };

    const {
        locale
    } = params;

    const {
        children
    } = props;

    const url = Endpoints.images(DefaultImagesFilters)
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
