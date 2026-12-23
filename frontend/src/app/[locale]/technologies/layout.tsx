import type { Metadata } from "next";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import { initTranslations } from "@/shared/i18n";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";

// "technologies" first: it is the default namespace; "apps" for the title card, "common" for the shared UI.
const NAMESPACES = ["technologies", "apps", "common"];

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}

/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: Pick<Props, "params">): Promise<Metadata> {
    return appMetadata((await props.params).locale, AppRoutes.technologies);
}

export default async function TechnologiesLayout(props: Props) {
    // the middleware only lets the supported locales through
    const { locale } = (await props.params) as { locale: LocaleT };
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {props.children}
        </TranslationsProvider>
    );
}
