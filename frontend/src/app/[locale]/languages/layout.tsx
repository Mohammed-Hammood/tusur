import type { Metadata } from "next";
import { initTranslations } from "@/shared/i18n";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import { LanguagesSync } from "@/components/languages/sync";

// "languages" first: it is the default namespace of the pages of this app.
const NAMESPACES = ["languages", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    // its own title and description (languages.json), as a template for the course and lesson pages
    const { locale } = await props.params;
    const { t } = await initTranslations(locale as LocaleT, NAMESPACES);
    return {
        ...(await appMetadata(locale, AppRoutes.languages)),
        title: { default: t("page_title"), template: `%s | ${t("site_title", { ns: "common" })}` },
        description: t("page_description"),
    };
}

export default async function LanguagesLayout(props: Props) {
    const locale = (await props.params).locale as LocaleT;
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {props.children}
            {/* logged in: the saved words and the lesson progress follow the account to its other devices */}
            <LanguagesSync />
        </TranslationsProvider>
    );
}
