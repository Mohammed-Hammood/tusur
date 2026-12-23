import { NextRequest, NextResponse } from "next/server";
import en from "./texts/en.json";
import ar from "./texts/ar.json";
import fa from "./texts/fa.json";
import ru from "./texts/ru.json";
import es from "./texts/es.json";
import code from "./texts/code.json";

/**
 * Texts of the typing speed test, one JSON file per language (./texts/<code>.json):
 *   { "easy" | "medium" | "hard": { "text" | "numbers" | "symbols" | "all": ["text", ...] }, "common": ["word", ...] }
 * and ./texts/code.json for code (the same in every language): { "easy" | "medium" | "hard": ["code", ...] }.
 * The levels and the text types are the options of the settings card.
 * The files are generated from sentence banks (each text: shuffled passes, 1200+ characters, long enough for 5 minutes).
 * "common" texts are random sequences of the most common words (easy: the first 50, medium: 100, hard: all).
 *
 * GET /api/tst?language=english&level=0&text_type=all -> { texts: [{ id, text }] }
 */
type LevelT = "easy" | "medium" | "hard";
type TextsFileT = Record<LevelT, Record<string, string[]>> & { common: string[] };

/** The language names saved in the settings -> the file of the language. */
const FILES: Record<string, TextsFileT> = { english: en, arabic: ar, persian: fa, russian: ru, spanish: es };

/** Saved level numbers -> level names (0 and 1 were the first two levels, "medium" came later as 2). */
const LEVELS: Record<string, LevelT> = { "0": "easy", "2": "medium", "1": "hard" };

const COMMON_WORDS: Record<LevelT, number> = { easy: 50, medium: 100, hard: Infinity };
const COMMON_TEXTS = 5;
const COMMON_LENGTH = 1500;

/** Random texts of the most common words (a new set on every request). */
function commonTexts(words: string[], level: LevelT): string[] {
    const pool = words.slice(0, COMMON_WORDS[level]);
    return Array.from({ length: COMMON_TEXTS }, () => {
        const result: string[] = [];
        let length = 0;
        while (length < COMMON_LENGTH) {
            const word = pool[Math.floor(Math.random() * pool.length)];
            result.push(word);
            length += word.length + 1;
        }
        return result.join(" ");
    });
}

export function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const file = FILES[params.get("language") ?? "english"];
    const level = LEVELS[params.get("level") ?? "0"];
    const type = params.get("text_type") ?? "all";

    const texts = !file || !level
        ? undefined
        : type === "common"
            ? commonTexts(file.common, level)
            : type === "code"
                ? (code as Record<LevelT, string[]>)[level]
                : file[level]?.[type];
    if (!texts?.length) return NextResponse.json({ error: "Unknown language, level or text type" }, { status: 400 });

    return NextResponse.json(
        { texts: texts.map((text, index) => ({ id: index + 1, text })) },
        // fixed texts change only with a new deployment; common words are new on every request
        { headers: { "Cache-Control": type === "common" ? "no-store" : "public, max-age=3600, stale-while-revalidate=86400" } },
    );
}
