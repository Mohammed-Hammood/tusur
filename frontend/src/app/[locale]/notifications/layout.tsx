import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "notifications" first: it is the default namespace, so t("page_title") reads notifications.json.
// Nothing is prefetched: the notifications need the user's token, they load on the client (then are pushed over a websocket).
const NAMESPACES = ["notifications", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function NotificationsLayout(props: Props) {
    // the middleware only lets the supported locales through
    const { locale } = (await props.params) as { locale: LocaleT };
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {props.children}
        </TranslationsProvider>
    );
}
