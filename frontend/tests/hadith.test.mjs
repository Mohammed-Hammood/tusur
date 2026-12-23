// Unit tests of the hadith app: the API answers turned into the app's types, links, the saved data and the translations.
// Grades and search are the backend's (backend/tests/test_hadith.py).
// Run: npm run test:hadith
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { toBook, toHadith, toPage } from "../src/components/hadith/api/hadith-mappers.ts"
import { HADITH_MAX_SAVED, HADITH_PAGE_SIZE } from "../src/components/hadith/constants/index.ts"
import { formatHadithText } from "../src/components/hadith/lib/format-hadith-text.ts"
import { hadithDefaults, repairHadithData } from "../src/components/hadith/lib/saved-data.ts"
import { hadithFiltersKey, hadithListUrl, readUrlFilters } from "../src/components/hadith/lib/url-filters.ts"
import { pickTranslation, translationProgress } from "../src/components/hadith/lib/translation.ts"
import { highlightParts, searchTerms } from "../src/components/hadith/lib/highlight.ts"
import { clampLines, fitText, wrapLines } from "../src/shared/lib/share-image.ts"
import { findIsnad } from "../src/components/hadith/lib/isnad.ts"
import { savedHadithMatches } from "../src/components/hadith/lib/saved-search.ts"

const LOCALES = ["en", "ar", "fa", "es", "ru"]
const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf-8"))

const hadith = (n, fields = {}) => ({
    id: `book:${n}`, bookKey: "book", bookTitle: "Book", bookTitleAr: "كتاب", tradition: "sunni", compiler: "",
    number: String(n), reference: "", sectionId: "1", sectionTitle: "", arabic: "", english: "", persian: "", spanish: "", russian: "", narrator: "", gradings: [], edited: [],
    ...fields,
})

test("the filters go into a link and come back from it; wrong values are left out", () => {
    assert.equal(hadithListUrl({}), "/hadith")
    assert.equal(hadithListUrl({ book: "sahih_muslim", section: "", q: " ", level: "all" }), "/hadith?book=sahih_muslim")
    const url = hadithListUrl({ book: "al_kafi_al_kulayni", section: "3", q: "العقل", level: "sahih" })
    assert.deepEqual(readUrlFilters(url.split("?")[1]), { book: "al_kafi_al_kulayni", section: "3", q: "العقل", level: "sahih" })
    assert.deepEqual(readUrlFilters("?book=../etc&section=<b>&level=great&q="), {})
    assert.equal(readUrlFilters(`?q=${"a".repeat(500)}`).q.length, 100)
    assert.equal(hadithListUrl({ book: "b", order: "reverse", page: 3 }), "/hadith?book=b&order=reverse&page=3")
    assert.equal(hadithListUrl({ book: "b", order: "book", page: 1 }), "/hadith?book=b")
    assert.deepEqual(readUrlFilters("?order=longest&page=4"), { order: "longest", page: 4 })
    assert.deepEqual(readUrlFilters("?order=random&page=-2"), {})
    assert.notEqual(hadithFiltersKey({ book: "b" }), hadithFiltersKey({ book: "b", order: "reverse" }))
    assert.equal(hadithFiltersKey({ book: "b", q: " x " }), hadithFiltersKey({ book: "b", q: "x" }))
    assert.notEqual(hadithFiltersKey({ book: "b" }, 10), hadithFiltersKey({ book: "b" }, 30))
})

test("a search of every book goes into a link without book or chapter, and has its own page key", () => {
    const url = hadithListUrl({ all: true, tradition: "shia", book: "sahih_muslim", section: "3", q: "العقل", page: 2 })
    assert.equal(url, `/hadith?scope=all&tradition=shia&q=${encodeURIComponent("العقل")}&page=2`)
    assert.deepEqual(readUrlFilters(url.split("?")[1]), { all: true, tradition: "shia", q: "العقل", page: 2 })
    assert.equal(hadithListUrl({ all: true, tradition: "all" }), "/hadith?scope=all")
    // the tradition only counts with every book; a wrong one is left out
    assert.deepEqual(readUrlFilters("?tradition=shia&book=b"), { book: "b" })
    assert.deepEqual(readUrlFilters("?scope=all&tradition=other"), { all: true })
    // one book and every book never share a page; the book does not matter to a search of every book
    assert.notEqual(hadithFiltersKey({ book: "b", q: "x" }), hadithFiltersKey({ book: "b", all: true, q: "x" }))
    assert.equal(hadithFiltersKey({ book: "a", all: true, q: "x" }), hadithFiltersKey({ book: "b", all: true, q: "x" }))
    assert.notEqual(hadithFiltersKey({ all: true, tradition: "sunni" }), hadithFiltersKey({ all: true, tradition: "shia" }))
})

test("the API's hadith and books become the app's types; pages count from 0 in the app", () => {
    const api = {
        id: "al_kafi_al_kulayni:1:6", book: "al_kafi_al_kulayni", book_title: "al-Kafi", book_title_ar: "الكافي", tradition: "shia",
        compiler: "al-Kulayni", number: "1:6", reference: "1:6", section: "1", section_title: "Intellect",
        arabic: "نص", english: "Text", narrator: "", gradings: [{ scholar: "al-Majlisi", label: "صحيح", level: "sahih" }],
    }
    const hadith = toHadith(api)
    assert.equal(hadith.bookKey, "al_kafi_al_kulayni")
    assert.equal(hadith.bookTitleAr, "الكافي")
    assert.equal(hadith.sectionId, "1")
    assert.equal(hadith.sectionTitle, "Intellect")
    assert.deepEqual(hadith.gradings, api.gradings)
    assert.equal(hadith.persian, "")
    assert.equal(toHadith({ ...api, persian: "متن" }).persian, "متن")

    const book = toBook({ key: "k", title: "T", title_ar: "ت", tradition: "sunni", compiler: "", license: "", hadith_count: 42, graded_count: 3, scholars: [], sections: [] })
    assert.equal(book.titleAr, "ت")
    assert.equal(book.count, 42)
    assert.equal(book.gradedCount, 3)
    assert.deepEqual(book.translated, {}) // an answer from before the counts
    const counted = toBook({ key: "k", title: "T", title_ar: "", tradition: "shia", compiler: "", license: "", hadith_count: 40, graded_count: 0, scholars: [], sections: [], translated: { fa: 12, es: 0, ru: 3 } })
    assert.equal(translationProgress(counted, "fa"), "12/40")
    assert.equal(translationProgress(counted, "en"), "")
    assert.equal(translationProgress(counted, null), "")

    const items = Array.from({ length: 20 }, () => api)
    assert.equal(toPage({ items, count: 45 }, 1, 20).hasMore, true)
    assert.equal(toPage({ items, count: 45 }, 2, 20).hasMore, false)
    assert.equal(toPage({ items, count: 45 }, 1, 20).total, 45)
    assert.equal(toPage({ items: items.slice(0, HADITH_PAGE_SIZE), count: 45 }, 3).hasMore, true) // 10 a page by default
})

test("the copied text has the Arabic, the English, the source line and the gradings", () => {
    const text = formatHadithText(hadith(7, { arabic: "نص", english: "Text", reference: "Book 1, Hadith 7", gradings: [{ scholar: "al-Albani", label: "Sahih", level: "sahih" }] }), "Sahih al-Bukhari", "Revelation")
    assert.equal(text, "نص\n\nText\n\nSahih al-Bukhari · Revelation · Book 1, Hadith 7\n\nal-Albani: Sahih")
})

test("the translation shown: only the chosen language (the site's for auto), never the English instead", () => {
    const both = hadith(1, { english: "Text", persian: "متن" })
    assert.deepEqual(pickTranslation(both, "auto", "fa"), { language: "fa", text: "متن" })
    assert.deepEqual(pickTranslation(both, "auto", "ar"), { language: "en", text: "Text" })
    assert.deepEqual(pickTranslation(both, "en", "fa"), { language: "en", text: "Text" })
    assert.deepEqual(pickTranslation(both, "ru", "en"), { language: "ru", text: "" })
    assert.deepEqual(pickTranslation(both, "auto", "es"), { language: "es", text: "" })
    assert.equal(pickTranslation(both, "off", "fa"), null)
})

test("saved data is repaired: wrong values become the defaults, saved ids stay unique and limited", () => {
    assert.deepEqual(repairHadithData(null), hadithDefaults())
    assert.deepEqual(repairHadithData("broken"), hadithDefaults())
    const repaired = repairHadithData({
        bookKey: "../etc/passwd",
        traditionFilter: "shia",
        level: "maybe",
        translation: "de",
        fontSize: 400,
        lineHeight: 2.123,
        fontFamily: "Comic Sans",
        backgroundColor: "red; position: fixed",
        savedIds: ["sahih_muslim:12", "sahih_muslim:12", 5, "bad id", ...Array.from({ length: 300 }, (_, i) => `al_kafi_al_kulayni:${i}`)],
    })
    assert.equal(repaired.bookKey, hadithDefaults().bookKey)
    assert.equal(repaired.traditionFilter, "shia")
    assert.equal(repaired.level, "all")
    assert.equal(repaired.translation, "auto")
    assert.equal(repaired.pageSize, 10)
    assert.equal(repairHadithData({ pageSize: 50 }).pageSize, 50)
    assert.equal(repairHadithData({ pageSize: 1000 }).pageSize, 10)
    assert.equal(repairHadithData({ translation: "ru" }).translation, "ru")
    assert.equal(repaired.fontSize, 40)
    assert.equal(repaired.lineHeight, 2.12)
    assert.equal(repaired.fontFamily, "Amiri")
    assert.equal(repaired.backgroundColor, "")
    assert.equal(repairHadithData({ backgroundColor: "#FEF3C7", fontFamily: "Noto Sans Arabic" }).backgroundColor, "#FEF3C7")
    assert.equal(repaired.savedIds[0], "sahih_muslim:12")
    assert.equal(repaired.savedIds.filter((id) => id === "sahih_muslim:12").length, 1)
    assert.equal(repaired.savedIds.length, HADITH_MAX_SAVED)
})

test("every language has the same hadith keys, the title of every book and of every titled chapter", () => {
    const english = Object.keys(readJson("../public/locales/en/hadith.json")).sort()
    // the books and titled chapters as the Arabic files have them (build-chapter-translations.py writes them for every
    // book of the database, and stops when a title has no translation): the other languages must have the same
    const bookKeys = Object.keys(readJson("../public/locales/ar/hadith-books.json")).sort()
    const arabicChapters = readJson("../public/locales/ar/hadith-chapters.json")
    assert.ok(bookKeys.length > 0)
    for (const locale of LOCALES) {
        assert.deepEqual(Object.keys(readJson(`../public/locales/${locale}/hadith.json`)).sort(), english, locale)
        assert.ok(readJson(`../public/locales/${locale}/apps.json`).hadith_app_title, locale)
        if (locale === "en") continue // English titles come from the data
        const titles = readJson(`../public/locales/${locale}/hadith-books.json`)
        for (const key of bookKeys) assert.ok(titles[key]?.trim(), `${locale} title of ${key}`)
        const chapters = readJson(`../public/locales/${locale}/hadith-chapters.json`)
        assert.deepEqual(Object.keys(chapters).sort(), Object.keys(arabicChapters).sort(), `${locale} books with chapters`)
        for (const [key, sections] of Object.entries(arabicChapters)) {
            for (const id of Object.keys(sections)) assert.ok(chapters[key]?.[id]?.trim(), `${locale} ${key} ${id}`)
        }
    }
})

test("search words are marked like the server finds them", () => {
    const marked = (text, query) => highlightParts(text, searchTerms(query)).filter((part) => part.match).map((part) => part.text)
    // diacritics in the text, alef with hamza and ta marbuta typed plainly
    assert.deepEqual(marked("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ", "انما"), ["إِنَّمَا"])
    assert.deepEqual(marked("قال رسول الله: الصلاةُ نورٌ", "الصلاه"), ["الصلاةُ"])
    // accents and case ignored, every occurrence of every word
    assert.deepEqual(marked("Las intenciones; ESTA intención", "intencion esta"), ["intencion", "ESTA", "intención"])
    assert.deepEqual(marked("Всё по намерениям", "все"), ["Всё"])
    // touching matches make one mark, and the rest of the text is kept as it is
    const parts = highlightParts("abcabc", searchTerms("abc"))
    assert.deepEqual(parts, [{ text: "abcabc", match: true }])
    assert.equal(highlightParts("no match here", searchTerms("zzz")).map((part) => part.text).join(""), "no match here")
    assert.deepEqual(searchTerms("  "), [])
})

test("the places to continue reading are kept only when valid", () => {
    const repaired = repairHadithData({
        lastRead: {
            sahih_al_bukhari: { number: "12", reference: "1:12" },
            al_kafi_al_kulayni: { number: "1:6" },
            "Bad Key": { number: "1" },
            sahih_muslim: { number: "<script>" },
            jami_al_tirmidhi: "7",
        },
    })
    assert.deepEqual(repaired.lastRead, {
        sahih_al_bukhari: { number: "12", reference: "1:12" },
        al_kafi_al_kulayni: { number: "1:6", reference: "" },
    })
    assert.deepEqual(repairHadithData({ lastRead: ["x"] }).lastRead, {})
    assert.deepEqual(hadithDefaults().lastRead, {})
})

test("the image's text is wrapped by words, cut with an ellipsis, and drawn as big as it fits", () => {
    const measure = (text) => text.length * 10 // every character 10 px wide
    assert.deepEqual(wrapLines("aa bb cc dd", 50, measure), ["aa bb", "cc dd"])
    // line breaks stay; a word longer than the width gets a line of its own
    assert.deepEqual(wrapLines("aa\n\nbbbbbbbbbb cc", 50, measure), ["aa", "bbbbbbbbbb", "cc"])
    assert.deepEqual(wrapLines("قال رسول الله", 70, measure), ["قال", "رسول", "الله"])
    assert.deepEqual(clampLines(["a", "b"], 3, 50, measure), { lines: ["a", "b"], cut: false })
    // the last line kept loses words until "…" fits
    assert.deepEqual(clampLines(["aa bb", "cc dd", "ee"], 2, 50, measure), { lines: ["aa bb", "cc…"], cut: true })

    const measureAt = (size) => (text) => text.length * size / 2
    const short = fitText("one two", [40, 20], 1.5, 400, 200, measureAt)
    assert.equal(short.size, 40)
    assert.equal(short.cut, false)
    const long = fitText("word ".repeat(60).trim(), [40, 20], 1.5, 400, 200, measureAt)
    assert.equal(long.size, 20)
    assert.equal(long.cut, true)
    assert.ok(long.lines.length * long.lineHeight <= 200)
    assert.ok(long.lines.at(-1).endsWith("…"))
})

test("the translated-only filter goes into a link and has its own page key", () => {
    const url = hadithListUrl({ book: "b", translated: "fa", level: "sahih" })
    assert.equal(url, "/hadith?book=b&level=sahih&translated=fa")
    assert.deepEqual(readUrlFilters(url.split("?")[1]), { book: "b", level: "sahih", translated: "fa" })
    assert.deepEqual(readUrlFilters("?translated=de"), {})
    assert.notEqual(hadithFiltersKey({ book: "b" }), hadithFiltersKey({ book: "b", translated: "fa" }))
    assert.notEqual(hadithFiltersKey({ all: true }), hadithFiltersKey({ all: true, translated: "ru" }))
})

test("the chain of narrators is cut from the start of the Arabic where the speech begins", () => {
    // al-Kafi: «قال» after the Imam's name starts the speech; the numbering is left out
    assert.equal(
        findIsnad("4ـ مُحَمَّدُ بْنُ يَحْيَى عَنْ أَحْمَدَ بْنِ مُحَمَّدِ بْنِ عِيسَى عَنِ ابْنِ فَضَّالٍ عَنْ أَبِي عَبْدِ الله (عَلَيْهِ السَّلام) قَالَ مَا لَمْ يُوَافِقْ مِنَ الْحَدِيثِ الْقُرْآنَ فَهُوَ زُخْرُفٌ."),
        "مُحَمَّدُ بْنُ يَحْيَى عَنْ أَحْمَدَ بْنِ مُحَمَّدِ بْنِ عِيسَى عَنِ ابْنِ فَضَّالٍ عَنْ أَبِي عَبْدِ الله (عَلَيْهِ السَّلام)",
    )
    // «سمعت X» stays in the chain, up to «يقول»
    assert.equal(
        findIsnad("عَنْ يَحْيَى الْحَلَبِيِّ عَنْ أَيُّوبَ بْنِ الْحُرِّ قَالَ سَمِعْتُ أَبَا عَبْدِ الله (عَلَيْهِ السَّلام) يَقُولُ كُلُّ شَيْءٍ مَرْدُودٌ إِلَى الْكِتَابِ وَالسُّنَّةِ"),
        "عَنْ يَحْيَى الْحَلَبِيِّ عَنْ أَيُّوبَ بْنِ الْحُرِّ قَالَ سَمِعْتُ أَبَا عَبْدِ الله (عَلَيْهِ السَّلام)",
    )
    // al-Khisal: «قال: حدثنا» goes on
    assert.equal(
        findIsnad("2-88 حدثنا أبي رضي الله عنه قال: حدثنا أحمد بن إدريس، عن محمد بن أحمد، عن جعفر بن محمد، عن أبيه عليهم السلام قال: لا تحل الصدقة لبني هاشم إلا في وجهين"),
        "حدثنا أبي رضي الله عنه قال: حدثنا أحمد بن إدريس، عن محمد بن أحمد، عن جعفر بن محمد، عن أبيه عليهم السلام",
    )
    // Abu Dawud: «أنّ X قال»: X is the last narrator
    assert.equal(
        findIsnad("حَدَّثَنَا حَمَّادُ بْنُ سَلَمَةَ، عَنْ ثَابِتٍ الْبُنَانِيِّ، أَنَّ أَنَسَ بْنَ مَالِكٍ، قَالَ أُقِيمَتْ صَلاَةُ الْعِشَاءِ فَقَامَ رَجُلٌ"),
        "حَدَّثَنَا حَمَّادُ بْنُ سَلَمَةَ، عَنْ ثَابِتٍ الْبُنَانِيِّ، أَنَّ أَنَسَ بْنَ مَالِكٍ",
    )
    // no chain the usual way: nothing rather than a wrong cut
    assert.equal(findIsnad("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى"), null)
    assert.equal(findIsnad("عن أبي عبد الله (ع) قال: نعم"), null) // nothing left after the chain
})

test("the narrator filter goes into a link", () => {
    const url = hadithListUrl({ book: "b", narrator: " Abu Huraira " })
    assert.equal(url, "/hadith?book=b&narrator=Abu+Huraira")
    assert.deepEqual(readUrlFilters(url.split("?")[1]), { book: "b", narrator: "Abu Huraira" })
    assert.notEqual(hadithFiltersKey({ book: "b" }), hadithFiltersKey({ book: "b", narrator: "Abu Huraira" }))
})

test("the notes of saved hadith are repaired", () => {
    const repaired = repairHadithData({ savedIds: ["b:1", "b:2"], savedNotes: { "b:1": "  read again  ", "b:2": "   ", "b:9": "not saved", "b:3": 5 } })
    assert.deepEqual(repaired.savedNotes, { "b:1": "read again" })
    assert.deepEqual(repairHadithData({ savedNotes: [] }).savedNotes, {})
    assert.equal(repairHadithData({ savedIds: ["b:1"], savedNotes: { "b:1": "x".repeat(2000) } }).savedNotes["b:1"].length, 1000)
})

test("the saved hadith are searched with their notes", () => {
    const hadith = { arabic: "إنما الأعمال بالنيات", english: "Actions are by intentions", persian: "", spanish: "", russian: "", narrator: "Umar", bookTitle: "Sahih al-Bukhari", bookTitleAr: "صحيح البخاري", number: "1", reference: "1:1" }
    assert.equal(savedHadithMatches(hadith, []), true)
    assert.equal(savedHadithMatches(hadith, searchTerms("ACTIONS bukhari")), true)
    assert.equal(savedHadithMatches(hadith, searchTerms("الاعمال")), true)
    assert.equal(savedHadithMatches(hadith, searchTerms("memorize")), false)
    assert.equal(savedHadithMatches(hadith, searchTerms("memorize"), "Memorize this week"), true)
    assert.equal(savedHadithMatches(hadith, searchTerms("بخاری"), "", ["بخاری"]), true)
})
