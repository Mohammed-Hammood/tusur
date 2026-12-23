import { initTranslations, TranslationsProvider } from "@/shared/i18n";
import { QuranPlayerFrame } from "@/components/quran";

const NAMESPACES = ["quran"];

/**
 * Mounted once in the root layout (not in the Quran layout) so the audio
 * player stays visible and keeps playing while the user browses any page of
 * the main app. It brings its own translations because the root layout only
 * loads the "common" namespace.
 */
export async function QuranPlayerHost({ locale }: { locale: LocaleT }) {
  const { resources } = await initTranslations(locale, NAMESPACES);
  return (
    <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
      <QuranPlayerFrame />
    </TranslationsProvider>
  );
}
