"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import { loadSearchIndex, loadTafsir, loadTranslation, loadSurah, loadSurahs, type SearchScope, TOTAL_SURAHS } from "../lib";
import type { LanguageCode } from "../lib";

/**
 * Data comes from bundled JSON (no network API), so results never go stale.
 * React Query still gives us async loading states, de-duplication and an
 * in-memory cache for the lazily loaded chunks.
 */

export function useSurahs(lang: LanguageCode) {
  return useQuery({
    queryKey: ["surahs", lang],
    queryFn: () => loadSurahs(lang),
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function useSurahDetail(surah: number, lang: LanguageCode) {
  return useQuery({
    queryKey: ["surah", surah, lang],
    queryFn: () => loadSurah(lang, surah),
    enabled: Number.isInteger(surah) && surah >= 1 && surah <= TOTAL_SURAHS,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

/** The whole-Quran search index for Arabic or a translation language. */
export function useSearchIndex(scope: SearchScope, enabled: boolean) {
  return useQuery({
    queryKey: ["search-index", scope],
    queryFn: () => loadSearchIndex(scope),
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export type TranslationMap = Record<
  string,
  { data?: Record<number, string>; loading: boolean; error: boolean }
>;

/** Loads several translations of one surah in parallel (each cached separately). */
export function useSurahTranslations(surah: number, ids: string[]): TranslationMap {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: ["translation", id, surah],
      queryFn: () => loadTranslation(id, surah),
      enabled: Number.isInteger(surah) && surah >= 1 && surah <= TOTAL_SURAHS,
      staleTime: Infinity,
      gcTime: Infinity,
      retry: 1,
    })),
    // `combine` is structurally shared, so the map keeps its identity until
    // something really changes (keeps memoised ayah cards from re-rendering).
    combine: (results) => {
      const map: TranslationMap = {};
      ids.forEach((id, i) => {
        const r = results[i];
        map[id] = { data: r.data, loading: r.isLoading, error: r.isError };
      });
      return map;
    },
  });
}

export type TafsirMap = Record<
  string,
  { data?: string; loading: boolean; error: boolean }
>;

/** Loads the tafsirs of one ayah from the API. Only used once the user opens the panel. */
export function useAyahTafsirs(
  surah: number,
  ayah: number,
  ids: string[],
): TafsirMap {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: ["tafsir", id, surah, ayah],
      queryFn: () => loadTafsir(id, surah, ayah),
      staleTime: Infinity,
      gcTime: 1000 * 60 * 30,
      retry: 1,
    })),
    combine: (results) => {
      const map: TafsirMap = {};
      ids.forEach((id, i) => {
        const r = results[i];
        map[id] = { data: r.data, loading: r.isLoading, error: r.isError };
      });
      return map;
    },
  });
}
