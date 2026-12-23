import type { Metadata } from "next";
import { parseCurrencyPair } from "@/components/currency-converter/lib/rates";
import { initTranslations } from "@/shared/i18n";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string; pair: string }>
}

/** A pair's own title ("USD → EUR · Currency Converter") and address: /currency-converter only redirects here. */
export async function generateMetadata(props: Pick<Props, "params">): Promise<Metadata> {
    const { locale, pair } = await props.params;
    const parsed = parseCurrencyPair(pair);
    if (!parsed) return {};
    const [from, to] = parsed;
    const metadata = await appMetadata(locale, AppRoutes.currency_converter({ from, to }));
    const { t } = await initTranslations(locale as LocaleT, ["apps"]);
    return { ...metadata, title: `${from} → ${to} · ${t("currency_converter_app_title")}` };
}

export default function CurrencyPairLayout({ children }: Props) {
    return children;
}
