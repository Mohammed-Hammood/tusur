import FunMathHome from "./fun-math-home";
import { initTranslations } from "@/shared/i18n";
// adjust this import to where your TranslationsProvider lives
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

const NAMESPACES = ["funmath", "common"];

// Next 15: params is a Promise. On Next 14 use `{ params: { locale: LocaleT } }` and drop the await.
/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/fun-math");
}

export default async function FunMath({ params }: { params: Promise<{ locale: LocaleT }> }) {
    const { locale } = await params;
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            <FunMathHome />
        </TranslationsProvider>
    );
}