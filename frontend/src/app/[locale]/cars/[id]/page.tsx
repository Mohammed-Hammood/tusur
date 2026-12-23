import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarDetails } from "@/components/cars";
import { CAR_COMPANIES } from "@/components/cars/constants";
import { getCar } from "@/components/cars/lib/cars-data";
import { formatNumber } from "@/components/cars/lib/format-number";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; id: string }> };

// No generateStaticParams: a page per car in every language (5 x 1100+) made the build very long. The page is made
// when it is visited; an id that is not in the catalog is a 404 (notFound below).

/** The car's name as title, a summary of it as description, and its own address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, id } = await props.params;
    const car = getCar(id);
    const company = CAR_COMPANIES.find((item) => item.id === car?.company);
    if (!car || !company) return {};
    const { t } = await initTranslations(locale as LocaleT, ["cars"]);
    const description = t("car_summary", {
        name: car.name,
        company: company.name,
        country: t(`country_${company.country}`),
        body: t(`body_${car.body}`),
        year: formatNumber(car.year, locale),
    });
    return {
        title: car.name,
        description,
        openGraph: { title: car.name, description },
        alternates: pageAlternates(locale, AppRoutes.car(id)),
    };
}

export default async function Page(props: Props) {
    const { id } = await props.params;
    if (!getCar(id)) notFound();
    return <CarDetails id={id} />;
}
