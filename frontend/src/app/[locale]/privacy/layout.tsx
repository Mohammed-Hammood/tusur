import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "privacy" first: it is the default namespace, so the page reads privacy.json (and common.json as the fallback)
const NAMESPACES = ["privacy", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function PrivacyLayout(props: Props) {
    // the middleware only lets the supported locales through
    const { locale } = (await props.params) as { locale: LocaleT };
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {props.children}
        </TranslationsProvider>
    );
}
