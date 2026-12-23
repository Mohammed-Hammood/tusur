"use client";

import { registerQuranJsonSources } from "@/components/quran/lib";

// Registered when this client module loads (before any Quran component renders).
registerQuranJsonSources({
  index: (lang) => import(`quran-json/dist/chapters/${lang}/index.json`),
  chapter: (lang, n) => import(`quran-json/dist/chapters/${lang}/${n}.json`),
  whole: (lang) => import(`quran-json/dist/quran_${lang}.json`),
  arabic: () => import("quran-json/dist/quran.json"),
});

/** Renders nothing: it only makes sure the module above is loaded with the Quran route. */
export function QuranJsonSources() {
  return null;
}
