import type { HadithT } from "../types"

/** Plain text to copy: the Arabic, the translation shown (the English by default), the source line and the gradings. */
export function formatHadithText(hadith: HadithT, bookTitle: string, chapter = hadith.sectionTitle, translation = hadith.english): string {
    const source = [bookTitle, chapter, hadith.reference || hadith.number].filter(Boolean).join(" · ")
    const gradings = hadith.gradings.map((grading) => `${grading.scholar}: ${grading.label}`).join("\n")
    return [hadith.arabic, translation, source, gradings].filter(Boolean).join("\n\n")
}
