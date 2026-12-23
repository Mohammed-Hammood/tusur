// Types used only by the password-strength mini-app.

/** 0 "very weak" ... 4 "very strong". */
export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export type CheckId = "length" | "lowercase" | "uppercase" | "number" | "symbol" | "not_common" | "no_patterns";

export interface PasswordCheck {
    id: CheckId;
    passed: boolean;
}

export interface PasswordAnalysis {
    score: StrengthLevel;
    /** Estimated entropy, in bits (rounded). */
    entropy: number;
    length: number;
    /** Average time to guess it offline, in milliseconds (can be Infinity). */
    crackMs: number;
    checks: PasswordCheck[];
}

/** One line of "Recent checks": never the password itself. */
export interface HistoryItem {
    id: string;
    score: StrengthLevel;
    length: number;
    checkedAt: number;
}

export type BreachStatus = "idle" | "loading" | "found" | "clean" | "error";

export interface PasswordStrengthSettings {
    minLength: number;
    checkBreaches: boolean;
}
