import { redirect } from "next/navigation";
import { DEFAULT_UNIT_CATEGORY } from "@/components/unit-converter/constants";
import { AppRoutes } from "@/shared/routes";

type Props = { params: Promise<{ locale: LocaleT }> }

/** /unit-converter has no page of its own: it opens the default category (the "[category]" page). */
export default async function UnitConverterIndexPage(props: Props) {
    const params = await props.params;

    const {
        locale
    } = params;

    const path = AppRoutes.unit_converter_category({ category: DEFAULT_UNIT_CATEGORY });
    redirect(locale === "en" ? path : `/${locale}${path}`);
}
