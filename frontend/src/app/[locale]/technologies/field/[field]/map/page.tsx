import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearningMapPage } from "@/components/technologies";
import { MAPPED_FIELD_IDS } from "@/components/technologies/lib/learning-maps";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; field: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return MAPPED_FIELD_IDS.map((field) => ({ field }));
}

const findField = (value: string) => MAPPED_FIELD_IDS.find((id) => id === value);

/** "Frontend learning map" as title, a sentence about the path as description, and its address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, field } = await props.params;
    const id = findField(field);
    if (!id) return {};
    const { t } = await initTranslations(locale as LocaleT, ["technologies"]);
    const fieldTitle = t(`field_${id}`);
    const title = t("learning_map_title", { field: fieldTitle });
    const description = t("learning_map_description", { field: fieldTitle });
    return {
        title,
        description,
        openGraph: { title, description },
        alternates: pageAlternates(locale, AppRoutes.technologies_field_map(id)),
    };
}

export default async function Page(props: Props) {
    const id = findField((await props.params).field);
    if (!id) notFound();
    return <LearningMapPage field={id} />;
}
