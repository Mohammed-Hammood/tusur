import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/components/technologies";
import { TECHNOLOGY_CATEGORIES } from "@/components/technologies/constants";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return TECHNOLOGY_CATEGORIES.map((category) => ({ category }));
}

const findCategory = (value: string) => TECHNOLOGY_CATEGORIES.find((id) => id === value);

/** "Databases" as title, a sentence about the category as description, and its own address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, category } = await props.params;
    const id = findCategory(category);
    if (!id) return {};
    const { t } = await initTranslations(locale as LocaleT, ["technologies"]);
    const title = t(`category_${id}`);
    const description = t("category_page_description", { category: title });
    return {
        title,
        description,
        openGraph: { title, description },
        alternates: pageAlternates(locale, AppRoutes.technologies_category(id)),
    };
}

export default async function Page(props: Props) {
    const id = findCategory((await props.params).category);
    if (!id) notFound();
    return <CategoryPage category={id} />;
}
