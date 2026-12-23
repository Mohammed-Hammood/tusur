import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TechnologyDetails } from "@/components/technologies";
import { TECHNOLOGIES } from "@/components/technologies/lib/technologies-data";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; id: string }> };

// No generateStaticParams: a page per technology in every language (5 x 1000+) made the build very long. The page is
// made when it is visited; an id that is not in the catalogue is a 404 (notFound below).

/** The technology's name as title, what it does as description, and its own address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, id } = await props.params;
    const technology = TECHNOLOGIES.find((item) => item.id === id);
    if (!technology) return {};
    const { t } = await initTranslations(locale as LocaleT, ["technologies"]);
    const description = t(`tech_${id}_what`);
    return {
        title: technology.name,
        description,
        openGraph: { title: technology.name, description },
        alternates: pageAlternates(locale, AppRoutes.technology(id)),
    };
}

export default async function Page(props: Props) {
    const { id } = await props.params;
    if (!TECHNOLOGIES.some((item) => item.id === id)) notFound();
    return <TechnologyDetails id={id} />;
}
