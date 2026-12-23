import type { GroupKey } from "../types";

/** Character sets the brute-force attack can combine. */
export const CHAR_GROUPS: Record<GroupKey, string> = {
    digits: "0123456789",
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    // Russian (Cyrillic) alphabet: 33 letters including ё
    russianLower: "абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
    russianUpper: "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ",
    // Arabic-Indic digits U+0660–U+0669
    arabicDigits: "٠١٢٣٤٥٦٧٨٩",
    // Arabic alphabet: 28 base letters + common hamza/alef/ta/alef-maqsura forms
    arabicLetters: "ابتثجحخدذرزسشصضطظعغفقكلمنهوي" + "ءأإآؤئةى",
    symbols: "!@#$%^&*()-_=+[]{};:,.<>/?|~`'\"\\",
};

/** The order the toggles are shown in, and the neutral range label for each. */
export const GROUP_ORDER: { key: GroupKey; label: string }[] = [
    { key: "digits", label: "0–9" },
    { key: "lower", label: "a–z" },
    { key: "upper", label: "A–Z" },
    { key: "russianLower", label: "а–я" },
    { key: "russianUpper", label: "А–Я" },
    { key: "arabicDigits", label: "٠–٩" },
    { key: "arabicLetters", label: "أ–ي" },
    { key: "symbols", label: "!@#…" },
];

export const DEFAULT_GROUPS: Record<GroupKey, boolean> = {
    digits: true,
    lower: true,
    upper: false,
    russianLower: false,
    russianUpper: false,
    arabicDigits: false,
    arabicLetters: false,
    symbols: false,
};

/** A tiny built-in starter wordlist for the dictionary attack. */
export const COMMON_PASSWORDS: string[] = [
    "password", "123456", "123456789", "12345678", "12345", "qwerty",
    "abc123", "password1", "1234567", "111111", "1234567890", "123123",
    "000000", "iloveyou", "1234", "letmein", "monkey", "dragon",
    "sunshine", "princess", "admin", "welcome", "666666", "888888",
    "root", "toor", "pass", "test", "guest", "login",
    "changeme", "secret", "master", "hello", "freedom", "whatever",
    "qazwsx", "trustno1", "654321", "superman", "7777777", "123qwe",
    "zxcvbn", "football", "baseball", "shadow-sm", "michael", "jennifer",
    "hunter", "2000", "harley", "ranger", "buster", "thomas",
    "robert", "soccer", "batman", "test123", "passw0rd", "Password1",
    "P@ssw0rd", "default", "temp", "demo", "backup", "archive",
];
