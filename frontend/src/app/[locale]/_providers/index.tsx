import { initTranslations } from "@/shared/i18n";
import { parseSettingsCookie } from "@/shared/lib";
import { TranslationsProvider } from "./client-translation-provider"
import StoreProvider from "./store-provider";
import { ClientComponents } from "./client-components";
import { cookies } from "next/headers";
import QueryProvider from "./query-provider";
import { QueryClient, HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { loadSession } from "./load-session";

interface Props {
    children: React.ReactNode,
    locale: LocaleT,
}

export default async function Providers({ children, locale }: Props) {
    const cookieStore = await cookies();
    const [{ rejected, ...auth }, { resources }] = await Promise.all([
        loadSession(cookieStore.get("Authorization")?.value),
        initTranslations(locale, ['common']),
    ])
    const queryClient = new QueryClient()

    const rawSettings = cookieStore.get("settings")?.value;
    const settings = parseSettingsCookie(rawSettings);

    return (
        <TranslationsProvider locale={locale} resources={resources}>
            <QueryProvider >
                <HydrationBoundary state={dehydrate(queryClient)}>
                    <StoreProvider settings={settings} auth={auth}>
                        <ClientComponents sessionRejected={!!rejected}>
                            {children}
                        </ClientComponents>
                    </StoreProvider>
                </HydrationBoundary>
            </QueryProvider>
        </TranslationsProvider>
    )
}