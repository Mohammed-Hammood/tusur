import { globalAyahNumber, SURAH_VERSE_COUNTS } from "./quran";

/** [surah, ayah] where each of the 30 juz (الجزء) begins (Madinah mushaf, Hafs). */
export const JUZ_STARTS: ReadonlyArray<readonly [number, number]> = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111],
  [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75],
  [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32],
  [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

export const TOTAL_JUZ = JUZ_STARTS.length;

const TOTAL_AYAHS = 6236;

/** Inclusive 1–6236 ayah range covered by a juz (1-based). */
function juzRange(juz: number): [number, number] {
  const [s, a] = JUZ_STARTS[juz - 1];
  const start = globalAyahNumber(s, a);
  const end =
    juz < TOTAL_JUZ
      ? globalAyahNumber(...JUZ_STARTS[juz]) - 1
      : TOTAL_AYAHS;
  return [start, end];
}

/** Parts of a surah that fall inside a juz, or null when they don't overlap. */
export function surahPartInJuz(
  surah: number,
  juz: number,
): { from: number; to: number } | null {
  const count = SURAH_VERSE_COUNTS[surah - 1];
  const first = globalAyahNumber(surah, 1);
  const last = first + count - 1;
  const [js, je] = juzRange(juz);
  const from = Math.max(first, js);
  const to = Math.min(last, je);
  if (from > to) return null;
  return { from: from - first + 1, to: to - first + 1 };
}

/** First and last juz that a surah touches, e.g. Al-Baqarah → [1, 3]. */
export function juzSpanOfSurah(surah: number): [number, number] {
  const count = SURAH_VERSE_COUNTS[surah - 1];
  const first = globalAyahNumber(surah, 1);
  const last = first + count - 1;
  const at = (n: number) => {
    for (let j = TOTAL_JUZ; j >= 1; j--) if (juzRange(j)[0] <= n) return j;
    return 1;
  };
  return [at(first), at(last)];
}
