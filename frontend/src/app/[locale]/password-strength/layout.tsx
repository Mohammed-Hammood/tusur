import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

// "password-strength" first: it is the default namespace, so t("page_title") reads
// password-strength.json and anything missing there falls back to common.json.
const NAMESPACES = ["password-strength", "common"];

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/password-strength");
}

export default async function PasswordStrengthLayout(props: Props) {
    const params = (await props.params) as { locale: LocaleT };
    const { locale } = params;
    const { children } = props;

    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {children}
        </TranslationsProvider>
    );
}
