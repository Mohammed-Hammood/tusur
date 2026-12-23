import type { Metadata } from "next";
import { ComparePage } from "@/components/cars";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string }> };

/** The page shows the cars of the visitor (or of a shared link): it is not listed in the sitemap and search engines skip it. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale } = await props.params;
    const { t } = await initTranslations(locale as LocaleT, ["cars"]);
    return {
        title: t("compare_title"),
        alternates: pageAlternates(locale, AppRoutes.cars_compare),
        robots: { index: false, follow: true },
    };
}

/** The comparison of up to three cars (/cars/compare). */
export default function Page() {
    return <ComparePage />;
}
