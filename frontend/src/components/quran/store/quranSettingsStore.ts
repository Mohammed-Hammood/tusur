import { createPersistedStore } from "@/shared/lib/persisted-store";
import { sanitizeTafsirIds, DEFAULT_QURAN_FONT, isQuranFont, type QuranFontId, DEFAULT_TRANSLATION_IDS, sanitizeTranslationIds } from "../lib";

export type QuranViewMode = "translation" | "reading";

/** Width of the central column, as a percentage of the window. */
export const QURAN_WIDTH_MIN = 40;
export const QURAN_WIDTH_MAX = 100;
export const QURAN_WIDTH_STEP = 5;
export const QURAN_WIDTH_DEFAULT = 50;
/** The column is never narrower than this (px) nor wider than the window. */
export const COLUMN_MIN_PX = 766;

const clampWidth = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n)
    ? Math.min(QURAN_WIDTH_MAX, Math.max(QURAN_WIDTH_MIN, Math.round(n)))
    : QURAN_WIDTH_DEFAULT;

/** What is saved on this device (under `wot:quran-settings`). */
export type QuranSettingsStorageT = {
  /** Tafsirs offered under each ayah (opened with the tafsir button). */
  tafsirs: string[];
  /** Font used for all Quran text. */
  quranFont: QuranFontId;
  /** Translations shown under every ayah (any number, e.g. English + Russian). */
  translations: string[];
  /**
   * Per-ayah choice. Key is "surah:ayah". When present it replaces
   * `translations` for that one ayah.
   */
  ayahTranslations: Record<string, string[]>;
  /** "translation": one card per ayah with translations. "reading": continuous Arabic text. */
  viewMode: QuranViewMode;
  /** Max width of the central column in % of the window (min 766px applies). */
  contentWidth: number;
  arabicFontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
  autoPlayNext: boolean;
};

export type QuranSettingsState = QuranSettingsStorageT & {
  setTranslations: (ids: string[]) => void;
  toggleTranslation: (id: string) => void;
  setAyahTranslations: (key: string, ids: string[] | null) => void;
  setViewMode: (m: QuranViewMode) => void;
  setContentWidth: (pct: number) => void;
  setQuranFont: (f: QuranFontId) => void;
  toggleTafsir: (id: string) => void;
  setArabicFontSize: (size: number) => void;
  setShowTranslation: (show: boolean) => void;
  setShowTransliteration: (show: boolean) => void;
  setAutoPlayNext: (on: boolean) => void;
  reset: () => void;
};

const DEFAULT_SETTINGS: QuranSettingsStorageT = {
  translations: DEFAULT_TRANSLATION_IDS,
  ayahTranslations: {},
  viewMode: "translation",
  contentWidth: QURAN_WIDTH_DEFAULT,
  quranFont: DEFAULT_QURAN_FONT,
  tafsirs: [],
  arabicFontSize: 32,
  showTranslation: true,
  showTransliteration: false,
  autoPlayNext: true,
};

/** Font sizes of the Arabic text (px), the range of the settings sheet's slider. */
export const ARABIC_FONT_SIZE_MIN = 22;
export const ARABIC_FONT_SIZE_MAX = 56;
const clampFontSize = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n)
    ? Math.min(ARABIC_FONT_SIZE_MAX, Math.max(ARABIC_FONT_SIZE_MIN, Math.round(n)))
    : DEFAULT_SETTINGS.arabicFontSize;
const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

/** Turns anything read from the storage into valid settings. */
export function repairQuranSettings(saved: unknown): QuranSettingsStorageT {
  const p = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof QuranSettingsStorageT, unknown>>;
  const overrides: Record<string, string[]> = {};
  if (p.ayahTranslations && typeof p.ayahTranslations === "object") {
    for (const [key, ids] of Object.entries(p.ayahTranslations)) {
      if (/^\d+:\d+$/.test(key)) overrides[key] = sanitizeTranslationIds(ids);
    }
  }
  return {
    // An empty list is valid (user hid all), but a missing one isn't.
    translations: Array.isArray(p.translations) ? sanitizeTranslationIds(p.translations) : DEFAULT_SETTINGS.translations,
    ayahTranslations: overrides,
    viewMode: p.viewMode === "reading" ? "reading" : "translation",
    contentWidth: clampWidth(p.contentWidth),
    quranFont: isQuranFont(p.quranFont) ? p.quranFont : DEFAULT_QURAN_FONT,
    tafsirs: sanitizeTafsirIds(p.tafsirs),
    arabicFontSize: clampFontSize(p.arabicFontSize),
    showTranslation: bool(p.showTranslation, DEFAULT_SETTINGS.showTranslation),
    showTransliteration: bool(p.showTransliteration, DEFAULT_SETTINGS.showTransliteration),
    autoPlayNext: bool(p.autoPlayNext, DEFAULT_SETTINGS.autoPlayNext),
  };
}

export const useQuranSettingsStore = createPersistedStore<QuranSettingsState, QuranSettingsStorageT>(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setTranslations: (ids) =>
        set({ translations: sanitizeTranslationIds(ids) }),
      toggleTranslation: (id) =>
        set((s) => ({
          translations: sanitizeTranslationIds(
            s.translations.includes(id)
              ? s.translations.filter((x) => x !== id)
              : [...s.translations, id],
          ),
        })),
      setAyahTranslations: (key, ids) =>
        set((s) => {
          const next = { ...s.ayahTranslations };
          if (ids === null) delete next[key];
          else next[key] = sanitizeTranslationIds(ids);
          return { ayahTranslations: next };
        }),
      setViewMode: (viewMode) => set({ viewMode }),
      setContentWidth: (pct) => set({ contentWidth: clampWidth(pct) }),
      setQuranFont: (quranFont) => set({ quranFont }),
      toggleTafsir: (id) =>
        set((s) => ({
          tafsirs: sanitizeTafsirIds(
            s.tafsirs.includes(id)
              ? s.tafsirs.filter((x) => x !== id)
              : [...s.tafsirs, id],
          ),
        })),
      setArabicFontSize: (size) => set({ arabicFontSize: clampFontSize(size) }),
      setShowTranslation: (showTranslation) => set({ showTranslation }),
      setShowTransliteration: (showTransliteration) =>
        set({ showTransliteration }),
      setAutoPlayNext: (autoPlayNext) => set({ autoPlayNext }),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: "quran-settings",
      version: 1,
      save: ({ translations, ayahTranslations, viewMode, contentWidth, quranFont, tafsirs, arabicFontSize, showTranslation, showTransliteration, autoPlayNext }) =>
        ({ translations, ayahTranslations, viewMode, contentWidth, quranFont, tafsirs, arabicFontSize, showTranslation, showTransliteration, autoPlayNext }),
      repair: repairQuranSettings,
    },
);
