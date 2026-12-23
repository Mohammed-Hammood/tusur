import { COMMON_PASSWORDS, GUESSES_PER_SECOND, STRENGTH_THRESHOLDS } from "../constants";
import type { PasswordAnalysis, StrengthLevel } from "../types";

/** The same character 3 times in a row ("aaa"). */
const hasRepeats = (password: string) => /(.)\1{2,}/.test(password);

/** 4 characters in a row going up or down by one ("abcd", "4321"). */
function hasSequence(password: string): boolean {
    for (let i = 0; i + 3 < password.length; i++) {
        const step = password.charCodeAt(i + 1) - password.charCodeAt(i);
        if (Math.abs(step) !== 1) continue;
        if ([2, 3].every((k) => password.charCodeAt(i + k) - password.charCodeAt(i + k - 1) === step)) return true;
    }
    return false;
}

/** Strength of a password, computed in the browser (the password is never sent or stored). */
export function analyzePassword(password: string, minLength: number): PasswordAnalysis {
    const lower = /[a-z]/.test(password);
    const upper = /[A-Z]/.test(password);
    const number = /\d/.test(password);
    const symbol = /[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(password);
    const other = /[^\x00-\x7f]/.test(password);
    const common = COMMON_PASSWORDS.includes(password.toLowerCase());
    const patterns = hasRepeats(password) || hasSequence(password);

    const pool = (lower ? 26 : 0) + (upper ? 26 : 0) + (number ? 10 : 0) + (symbol ? 33 : 0) + (other ? 100 : 0);
    let entropy = password.length * Math.log2(pool || 1);
    if (patterns) entropy *= 0.7;
    if (common) entropy = Math.min(entropy, 10);

    const score = (password ? STRENGTH_THRESHOLDS.filter((t) => entropy >= t).length : 0) as StrengthLevel;
    return {
        score,
        entropy: Math.round(entropy),
        length: password.length,
        crackMs: password ? (2 ** entropy / GUESSES_PER_SECOND / 2) * 1000 : 0,
        checks: [
            { id: "length", passed: password.length >= minLength },
            { id: "lowercase", passed: lower },
            { id: "uppercase", passed: upper },
            { id: "number", passed: number },
            { id: "symbol", passed: symbol },
            { id: "not_common", passed: !!password && !common },
            { id: "no_patterns", passed: !!password && !patterns },
        ],
    };
}
