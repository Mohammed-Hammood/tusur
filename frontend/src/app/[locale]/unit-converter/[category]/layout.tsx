import type { Metadata } from "next";
import { categorySlug, parseUnitCategory } from "@/components/unit-converter/constants";
import { initTranslations } from "@/shared/i18n";
import { appMetadata } from "@/shared/lib/app-metadata";
import { AppRoutes } from "@/shared/routes";

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string; category: string }>
}

/** A category's own title ("Length · Unit Converter") and address: /unit-converter only redirects here. */
export async function generateMetadata(props: Pick<Props, "params">): Promise<Metadata> {
    const params = await props.params;
    const { locale } = params;
    // the address writes "data_rate" as "data-rate" (both are accepted: the canonical is the "-" form)
    const category = parseUnitCategory(params.category);
    if (!category) return {};
    const metadata = await appMetadata(locale, AppRoutes.unit_converter_category({ category: categorySlug(category) }));
    const { t } = await initTranslations(locale as LocaleT, ["unit-converter", "apps"]);
    return { ...metadata, title: `${t(`category_${category}`)} · ${t("unit_converter_app_title", { ns: "apps" })}` };
}

export default function UnitCategoryLayout({ children }: Props) {
    return children;
}
