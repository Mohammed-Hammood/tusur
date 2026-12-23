import { NumberGridHome } from "@/components/number-grid";
import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

const NAMESPACES = ["number-grid", "common"];

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/number-grid");
}

export default async function NumberGridPage(props: { params: Promise<{ locale: LocaleT }> }) {
    const { locale } = await props.params;
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            <NumberGridHome />
        </TranslationsProvider>
    );
}
