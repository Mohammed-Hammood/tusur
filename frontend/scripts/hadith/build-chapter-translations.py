#!/usr/bin/env python3
"""
Writes, for every hadith book (as the API lists them, or as a new snapshot's books.json has them):
  public/locales/<locale>/hadith-chapters.json  the chapter (section) titles: { "<bookKey>": { "<sectionId>": "<title>" } }
  public/locales/<locale>/hadith-books.json     the book titles: { "<bookKey>": "<title>" }

The English titles come from the source data and stay as they are. The translations live in
scripts/hadith/chapter-titles/part*.py as  "English title": (ar, fa, es, ru); the book titles in
chapter-titles/books.py as  "<bookKey>": (fa, es, ru) (Arabic: the data's titleAr). To add a book or refresh the
data: build a snapshot (build-hadith-data.py), add the new titles to a part file and books.py, run this script with
--books <snapshot>/books.json, then import the snapshot. It lists any title
that has no translation and exits with an error, so nothing ships half translated.

    python3 scripts/hadith/build-chapter-translations.py                              # the books of the live API
    python3 scripts/hadith/build-chapter-translations.py --books ~/hadith-data/books.json
"""
import argparse, importlib.util, json, os, sys, urllib.request

API = "https://api.worldoftechnology.net/api"

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")  # frontend/
LOCALES = ["ar", "fa", "es", "ru"]  # index into each translation tuple


def load_translations():
    merged = {}
    folder = os.path.join(ROOT, "scripts", "hadith", "chapter-titles")
    for name in sorted(os.listdir(folder)):
        if not (name.startswith("part") and name.endswith(".py")):
            continue
        spec = importlib.util.spec_from_file_location(name[:-3], os.path.join(folder, name))
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        for title, values in module.T.items():
            if len(values) != len(LOCALES):
                sys.exit(f"{name}: {title!r} needs {len(LOCALES)} translations")
            merged[title.strip()] = values
    return merged


def load_module(name):
    path = os.path.join(ROOT, "scripts", "hadith", "chapter-titles", name)
    spec = importlib.util.spec_from_file_location(name[:-3], path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def write_json(locale, namespace, data):
    with open(os.path.join(ROOT, "public", "locales", locale, f"{namespace}.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")


def write_book_titles(books):
    """Arabic from the data; Persian, Spanish and Russian from books.py; English reads the data's title."""
    titles = load_module("books.py").B
    missing = [b["key"] for b in books if b["key"] not in titles]
    if missing:
        sys.exit("No book title for: " + ", ".join(missing))
    write_json("ar", "hadith-books", {b["key"]: b["titleAr"] for b in books})
    for index, locale in enumerate(["fa", "es", "ru"]):
        write_json(locale, "hadith-books", {b["key"]: titles[b["key"]][index] for b in books})
    write_json("en", "hadith-books", {})
    print(f"book titles: {len(books)}")


def read_books(args):
    """The books with their key, titleAr and sections ({id, title}), from a snapshot's books.json or the API."""
    if args.books:
        with open(args.books, encoding="utf-8") as f:
            return json.load(f)
    with urllib.request.urlopen(f"{args.api.rstrip('/')}/hadith/books", timeout=60) as response:
        items = json.load(response)["items"]
    return [{"key": b["key"], "titleAr": b["title_ar"], "sections": b["sections"]} for b in items]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--books", help="A snapshot's books.json (for a book not imported yet); default: the API's books.")
    parser.add_argument("--api", default=API, help="The API to read the books from.")
    books = read_books(parser.parse_args())
    translations = load_translations()

    missing = sorted({s["title"].strip() for b in books for s in b["sections"] if s["title"].strip() and s["title"].strip() not in translations})
    if missing:
        print("No translation for:", *missing, sep="\n  ", file=sys.stderr)
        sys.exit(1)

    out_dir = os.path.join(ROOT, "public", "locales")
    for index, locale in enumerate(LOCALES):
        result = {
            b["key"]: {s["id"]: translations[s["title"].strip()][index] for s in b["sections"] if s["title"].strip()}
            for b in books
        }
        with open(os.path.join(out_dir, locale, "hadith-chapters.json"), "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print(f"{locale}: {sum(len(v) for v in result.values())} titles")
    # English reads the titles of the data as they are.
    with open(os.path.join(out_dir, "en", "hadith-chapters.json"), "w", encoding="utf-8") as f:
        f.write("{}\n")
    write_book_titles(books)


if __name__ == "__main__":
    main()
