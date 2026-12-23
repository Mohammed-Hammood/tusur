import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompanyPage } from "@/components/cars";
import { CAR_COMPANIES } from "@/components/cars/constants";
import { formatNumber } from "@/components/cars/lib/format-number";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: string; company: string }> };

// only the companies of the catalog have a page
export const dynamicParams = false;

export function generateStaticParams() {
    return CAR_COMPANIES.map(({ id }) => ({ company: id }));
}

const findCompany = (value: string) => CAR_COMPANIES.find((item) => item.id === value);

/** The company's name as title, a summary of it as description, and its own address in every language. */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, company: value } = await props.params;
    const company = findCompany(value);
    if (!company) return {};
    const { t } = await initTranslations(locale as LocaleT, ["cars"]);
    const description = t("company_summary", {
        company: company.name,
        country: t(`country_${company.country}`),
        year: formatNumber(company.founded, locale),
    });
    return {
        title: company.name,
        description,
        openGraph: { title: company.name, description },
        alternates: pageAlternates(locale, AppRoutes.car_company(company.id)),
    };
}

export default async function Page(props: Props) {
    const company = findCompany((await props.params).company);
    if (!company) notFound();
    return <CompanyPage company={company.id} />;
}
