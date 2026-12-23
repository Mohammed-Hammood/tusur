// Downloads the online-only translations once, so they work offline afterwards.
//
//   npm run fetch:translations
//
// Writes public/translations/<edition>.json (a few MB each). The app uses
// these files automatically and only falls back to the online API when a file
// is missing. Needs Node 18+ and an internet connection (run it on your
// machine, not in an offline build).
import { mkdir, writeFile } from "node:fs/promises";

const EDITIONS = [
  "fa.makarem",
  "fa.fooladvand",
  "fa.ayati",
  "fa.ghomshei",
  "ar.muyassar",
];
const OUT = new URL("../public/translations/", import.meta.url);

await mkdir(OUT, { recursive: true });
let failed = 0;

for (const edition of EDITIONS) {
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/quran/${edition}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const surahs = json.data.surahs.map((c) => ({
      number: c.number,
      englishName: c.englishName,
      ayahs: c.ayahs.map((a) => ({ numberInSurah: a.numberInSurah, text: a.text })),
    }));
    if (surahs.length !== 114) throw new Error(`expected 114 surahs, got ${surahs.length}`);
    await writeFile(new URL(`${edition}.json`, OUT), JSON.stringify({ data: { surahs } }));
    console.log(`✓ ${edition}`);
  } catch (e) {
    failed++;
    console.error(`✗ ${edition}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
