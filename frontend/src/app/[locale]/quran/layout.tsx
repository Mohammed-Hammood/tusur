import "@fontsource/amiri-quran/arabic-400.css";
import "@fontsource/scheherazade-new/arabic-400.css";
import "@fontsource/noto-naskh-arabic/arabic-400.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/lateef/arabic-400.css";
import { initTranslations, TranslationsProvider } from "@/shared/i18n";
import { QuranShell } from "@/components/quran";
import { QuranJsonSources } from "./quran-json-sources";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

// "quran" first: it is the default namespace, so t("nav.surahs") reads quran.json.
const NAMESPACES = ["quran", "common"];

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/quran");
}

export default async function QuranLayout(
    props: {
        children: React.ReactNode;
        params: Promise<{ locale: string }>;
    }
) {
    // the middleware only lets the supported locales through
    const params = (await props.params) as { locale: LocaleT };

    const {
        locale
    } = params;

    const {
        children
    } = props;

    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            <QuranJsonSources />
            <QuranShell>{children}</QuranShell>
        </TranslationsProvider>
    );
}
