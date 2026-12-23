import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";

// "messages" first: it is the default namespace, so t("page_title") reads messages.json
// and anything missing there (login texts, ...) falls back to common.json.
// Nothing is prefetched: the chats need the user's token, so they load on the client.
const NAMESPACES = ["messages", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export default async function MessagesLayout(props: Props) {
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