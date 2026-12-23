"use client";

import { useTranslation } from "react-i18next";
import { surahMeaning, surahName } from "../lib";

/** Surah names in the current interface language (re-renders when it changes). */
export function useSurahName() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  return {
    lang,
    name: (n: number) => surahName(lang, n),
    meaning: (n: number) => surahMeaning(lang, n),
  };
}
