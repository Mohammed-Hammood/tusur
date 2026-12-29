import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "users" first: it is the default namespace, so the profile card reads users.json and anything missing
// there falls back to common.json.
// "articles": the list of the user's articles (read with useTranslation("articles")).
const NAMESPACES = ["users", "common", "articles"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function ProfileLayout(props: Props) {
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
