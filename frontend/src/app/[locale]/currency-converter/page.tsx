import { redirect } from "next/navigation";
import { DEFAULT_CURRENCY_FROM, DEFAULT_CURRENCY_TO } from "@/components/currency-converter/constants";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: LocaleT }> }

/** /currency-converter has no page of its own: it opens the default pair (the "[pair]" page). */
export default async function CurrencyConverterIndexPage(props: Props) {
    const params = await props.params;

    const {
        locale
    } = params;

    const path = AppRoutes.currency_converter({ from: DEFAULT_CURRENCY_FROM, to: DEFAULT_CURRENCY_TO });
    redirect(locale === "en" ? path : `/${locale}${path}`);
}
