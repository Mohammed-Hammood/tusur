import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

// "maps" first: it is the default namespace, so t("page_title") reads maps.json
// and anything missing there falls back to common.json.
const NAMESPACES = ["maps", "common"];

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> }

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/maps");
}

/** Provides the mini-app's translations to the page. */
export default async function MapsLayout(props: Props) {
    const { locale } = (await props.params) as { locale: LocaleT };
    const { resources } = await initTranslations(locale, NAMESPACES);
    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {props.children}
        </TranslationsProvider>
    );
}
