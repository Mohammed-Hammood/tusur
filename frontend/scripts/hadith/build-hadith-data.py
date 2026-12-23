#!/usr/bin/env python3
"""
Builds a hadith snapshot (books.json and one file per book) from a clone of github.com/bayramkotan/isnady-data,
in a folder outside the repository (the hadith live only in the database).

    git clone --depth 1 https://github.com/bayramkotan/isnady-data ~/isnady-data
    python3 scripts/hadith/build-hadith-data.py --source ~/isnady-data --out ~/hadith-data

Nothing is written by hand: texts, sections and grades are copied from the source as they are.
The only derived field is `narrator`: the name in a leading "Narrated X:" of the English text
(empty when the English text does not start that way).
Then load it into a database: `python manage.py import_hadith --data ~/hadith-data` (see backend/hadith/DATA-SOURCES.md).
"""
import argparse, json, os, re, sys

BOOKS = [  # (tradition, folder in isnady-data)
    ("sunni", "sahih_al_bukhari"),
    ("sunni", "sahih_muslim"),
    ("sunni", "sunan_abi_dawud"),
    ("sunni", "jami_al_tirmidhi"),
    ("sunni", "sunan_al_nasai"),
    ("sunni", "sunan_ibn_majah"),
    ("sunni", "muwatta_malik_ibn_anas"),
    ("sunni", "al_arbain_al_nawawiyya"),
    ("sunni", "al_arbain_al_qudsiyya"),
    ("shia", "al_kafi_al_kulayni"),
    ("shia", "al_tawhid_al_shaykh_al_saduq"),
    ("shia", "uyun_akhbar_al_rida_al_shaykh_al_saduq"),
    ("shia", "al_amali_al_shaykh_al_saduq"),
    ("shia", "al_khisal_al_shaykh_al_saduq"),
    ("shia", "maani_al_akhbar_al_shaykh_al_saduq"),
    ("shia", "thawab_al_amal_wa_iqab_al_amal_al_shaykh_al_saduq"),
]
NARRATOR = re.compile(r"^(?:It was )?[Nn]arrated (?:that )?([^:]{2,110}?):")


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def clean(text):
    return re.sub(r"[ \t]+", " ", (text or "").replace("\\n", "\n")).strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True)
    parser.add_argument("--out", required=True, help="The folder to write the snapshot to (outside the repository).")
    args = parser.parse_args()
    os.makedirs(args.out, exist_ok=True)
    index = []

    for tradition, folder in BOOKS:
        base = os.path.join(args.source, "hadith", tradition, folder)
        book = load(os.path.join(base, "book.json"))
        ara = load(os.path.join(base, "ara.json"))
        eng = load(os.path.join(base, "eng.json"))
        titles = eng.get("sections") or ara.get("sections") or {}

        items, section_counts, scholars = [], {}, []
        for meta in book["hadiths"]:
            n = meta["n"]
            arabic, english = clean(ara["texts"].get(n)), clean(eng["texts"].get(n))
            if not arabic and not english:
                continue
            match = NARRATOR.match(english)
            grades = [[s, g] for s, g in meta.get("grades", [])]
            for s, _ in grades:
                if s not in scholars:
                    scholars.append(s)
            section = str(meta.get("s", 0))
            section_counts[section] = section_counts.get(section, 0) + 1
            items.append({
                "n": n,
                "ref": (meta.get("refs") or {}).get("in-book", ""),
                "s": section,
                "a": arabic,
                "e": english,
                "nr": re.sub(r"\s+", " ", match.group(1)).strip() if match else "",
                "g": grades,
            })

        sections = [
            {"id": sid, "title": titles.get(sid, ""), "count": count}
            for sid, count in sorted(section_counts.items(), key=lambda kv: int(kv[0]))
        ]
        meta = {
            "key": folder,
            "title": book["title"],
            "titleAr": book.get("title_ar", ""),
            "tradition": book["tradition"],
            "compiler": book.get("compiler", ""),
            "license": book.get("license") or "",
            "count": len(items),
            "gradedCount": sum(1 for i in items if i["g"]),
            "scholars": scholars,
            "sections": sections,
        }
        with open(os.path.join(args.out, f"{folder}.json"), "w", encoding="utf-8") as f:
            json.dump({"book": meta, "hadiths": items}, f, ensure_ascii=False, separators=(",", ":"))
        index.append(meta)
        print(f"{folder:28} {meta['count']:6} hadith  graded {meta['gradedCount']:6}  scholars {len(scholars)}", file=sys.stderr)

    with open(os.path.join(args.out, "books.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
