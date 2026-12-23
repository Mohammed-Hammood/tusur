import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "admin" first: it is the default namespace, so t("visitors") reads admin.json
// and anything missing there falls back to common.json.
const NAMESPACES = ["admin", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function AdminLayout(props: Props) {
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
