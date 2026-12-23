/** Surahs without a Bismillah line above them (Al-Fatihah has it as ayah 1). */
const NO_BISMILLAH_HEADER = new Set([1, 9]);

export function showsBismillah(surahNumber: number) {
  return !NO_BISMILLAH_HEADER.has(surahNumber);
}

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicNumerals(n: number | string) {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
}

export const TOTAL_SURAHS = 114;

/** Number of ayahs in each surah (index 0 = surah 1). Total 6,236. */
export const SURAH_VERSE_COUNTS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111,
  110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45,
  83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55,
  78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20,
  56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21,
  11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
] as const;

/** 1–6236 position of an ayah in the whole Quran (used by audio CDN files). */
export function globalAyahNumber(surah: number, ayah: number) {
  let n = 0;
  for (let i = 0; i < surah - 1; i++) n += SURAH_VERSE_COUNTS[i];
  return n + ayah;
}
