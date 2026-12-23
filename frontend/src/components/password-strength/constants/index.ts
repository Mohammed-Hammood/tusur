import type { StrengthLevel } from "../types";

/** Color of the meter segments for each level (red -> green). */
export const STRENGTH_COLORS: Record<StrengthLevel, string> = {
    0: "bg-red-500",
    1: "bg-orange-500",
    2: "bg-yellow-500",
    3: "bg-lime-500",
    4: "bg-green-500",
};

/** Entropy (bits) needed for the levels 1..4. */
export const STRENGTH_THRESHOLDS = [28, 36, 60, 80] as const;

export const DEFAULT_MIN_LENGTH = 12;
export const MIN_LENGTH_LIMITS = { min: 8, max: 32 } as const;

/** An offline attacker with fast hardware. */
export const GUESSES_PER_SECOND = 1e10;

export const MAX_HISTORY = 10;
export const BREACH_DEBOUNCE_MS = 600;

/** Have I Been Pwned "Pwned Passwords" range API (k-anonymity: only 5 hash characters are sent). */
export const PWNED_RANGE_URL = "https://api.pwnedpasswords.com/range";

export const COMMON_PASSWORDS: readonly string[] = [
    "password", "123456", "12345678", "123456789", "qwerty", "qwerty123", "abc123", "111111",
    "letmein", "welcome", "admin", "iloveyou", "monkey", "dragon", "football", "password1",
    "passw0rd", "1q2w3e4r", "000000", "123123", "login", "princess", "sunshine", "master",
];
