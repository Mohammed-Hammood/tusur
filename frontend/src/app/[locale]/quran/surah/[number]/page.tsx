import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SurahReader } from "@/components/quran";
import { TOTAL_SURAHS, surahMeaning, surahName } from "@/components/quran/lib";
import { initTranslations } from "@/shared/i18n";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

export function generateStaticParams() {
    return Array.from({ length: TOTAL_SURAHS }, (_, i) => ({ number: String(i + 1) }));
}

type Props = { params: Promise<{ locale: string; number: string }> };

/**
 * The surah's name in the page's language ("Surah Al-Baqarah (The Cow)", "سورة البقرة"), with the meaning of
 * the name where the app has one, and its own address in every language.
 */
export async function generateMetadata(props: Props): Promise<Metadata> {
    const { locale, number } = await props.params;
    const surah = Number(number);
    if (!Number.isInteger(surah) || surah < 1 || surah > TOTAL_SURAHS) return {};
    const { t } = await initTranslations(locale as LocaleT, ["quran"]);
    const meaning = surahMeaning(locale, surah);
    const title = t("common.surah_title", { name: surahName(locale, surah) });
    return {
        title: meaning ? `${title} (${meaning})` : title,
        // "/quran/surah/001" is surah 1: the canonical address has the plain number
        alternates: pageAlternates(locale, AppRoutes.quran_surah({ surah })),
    };
}

export default async function SurahPage(props: Props) {
    const params = await props.params;
    const n = Number(params.number);
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_SURAHS) notFound();
    return <SurahReader surah={n} />;
}
