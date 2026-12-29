import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "progress-tracker" first: it is the default namespace, so t("search") reads progress-tracker.json
// and anything missing there (modal buttons, categories...) falls back to common.json.
const NAMESPACES = ["progress-tracker", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function ProgressTrackerLayout(props: Props) {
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
            {children}
        </TranslationsProvider>
    );
}
