import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "favorites" first: it is the default namespace, so t("type") reads favorites.json
// and anything missing there (login texts, "Add to favorites", ...) falls back to common.json.
// "apps": the titles of the saved apps, shown in the language of the page.
// Nothing is prefetched: favorites need the user's token, so they load on the client.
const NAMESPACES = ["favorites", "common", "apps"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function FavoritesLayout(props: Props) {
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
