import { Suspense } from "react";
import { Game3X } from "@/components/3x";
import { initTranslations } from "@/shared/i18n";
import { TranslationsProvider } from "@/app/[locale]/_providers/client-translation-provider";
import type { Metadata } from "next";
import { appMetadata } from "@/shared/lib/app-metadata";

const NAMESPACES = ["3x", "common"];

// Same structure as FunMath: the server page loads the "3x" namespace and hands it to the client game.
/** The mini-app's title, description and own address (see appMetadata). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return appMetadata((await props.params).locale, "/3x");
}

export default async function Game3XPage({ params }: { params: Promise<{ locale: LocaleT }> }) {
    const { locale } = await params;
    const { resources } = await initTranslations(locale, NAMESPACES);

    return (
        <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
            {/* the game reads ?match=<id> from the address: that needs a boundary of its own */}
            <Suspense fallback={null}>
                <Game3X />
            </Suspense>
        </TranslationsProvider>
    );
}
