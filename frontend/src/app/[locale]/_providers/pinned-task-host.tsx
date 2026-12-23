import { initTranslations, TranslationsProvider } from "@/shared/i18n";
import { PinnedTaskWidget } from "@/components/progress-tracker/pinned-task";

// "progress-tracker" first, as in the progress tracker layout: anything missing there falls back to common.json.
const NAMESPACES = ["progress-tracker", "common"];

/**
 * Mounted once in the root layout (like the Quran player) so the pinned task timer stays on screen on every
 * page. It brings its own translations because the root layout only loads the "common" namespace.
 */
export async function PinnedTaskHost({ locale }: { locale: LocaleT }) {
  const { resources } = await initTranslations(locale, NAMESPACES);
  return (
    <TranslationsProvider locale={locale} namespaces={NAMESPACES} resources={resources}>
      <PinnedTaskWidget />
    </TranslationsProvider>
  );
}
