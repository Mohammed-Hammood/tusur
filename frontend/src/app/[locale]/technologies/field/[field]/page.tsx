import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FieldPage } from "@/components/technologies";
import { FIELD_IDS } from "@/components/technologies/lib/fields";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; field: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return FIELD_IDS.map((field) => ({ field }));
}

const findField = (value: string) => FIELD_IDS.find((id) => id === value);

/** "Frontend" as title, a sentence about the field as description, and its own address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, field } = await props.params;
    const id = findField(field);
    if (!id) return {};
    const { t } = await initTranslations(locale as LocaleT, ["technologies"]);
    const title = t(`field_${id}`);
    const description = t("field_page_description", { field: title });
    return {
        title,
        description,
        openGraph: { title, description },
        alternates: pageAlternates(locale, AppRoutes.technologies_field(id)),
    };
}

export default async function Page(props: Props) {
    const id = findField((await props.params).field);
    if (!id) notFound();
    return <FieldPage field={id} />;
}
