// Types used only by the typing speed test mini-app.

/** What the visitor chose for the test and the page; saved on this device. */
export type TypingSpeedTestSettingsT = {
    textSize: string;
    maxWidth: number;
    fontFamily: string;
    fontSize: number;
    fontColor: string;
    backgroundColor: string;
    textType: "numbers" | "text" | "symbols" | "all" | "common" | "code" | "quotes" | "custom";
    level: number;
    category: string;
    textLines: number;
    language: "arabic" | "russian" | "english" | "persian" | "spanish";
    minutes: number;
    /** "time": the test lasts `minutes`; "words": it ends after `words` words. */
    mode: "time" | "words";
    words: number;
    /** A wrong key does not move on: the character must be typed right. */
    stopOnError: boolean;
    /** Backspace does nothing (mistakes stay). */
    noBackspace: boolean;
    /** 3-2-1 before the clock starts. */
    countdown: boolean;
    /** Keyboard under the text with the next key. */
    showKeyboard: boolean;
    /** Minutes of practice a day (0: no goal). */
    dailyGoal: number;
}

export type TypingActivityDayT = { date: string; seconds: number }

export type TypingSpeedTestHistoryItemT = {
    id: string;
    /** Words per minute (5 correct characters = 1 word). */
    wpm: number;
    /** Percent of the typed characters that were correct. */
    accuracy: number;
    correct: number;
    incorrect: number;
    /** Length of the test in minutes. */
    minutes: number;
    language: TypingSpeedTestSettingsT["language"];
    level: number;
    textType: TypingSpeedTestSettingsT["textType"];
    /** ISO date of the end of the test. */
    created: string;
    /** Words per minute of every typed character, right or wrong. */
    raw: number;
    /** Net words per minute after every 5 seconds of the test. */
    samples?: number[];
    /** Mistakes per expected key ("a": 3, " ": 1), the most missed first. */
    misses?: Record<string, number>;
    /** A "weak keys" practice text: not counted for the best result and the progress. */
    practice?: boolean;
    /** Word-count tests: the number of words (the time is then `minutes`, a fraction). */
    words?: number;
}

/** What is saved on this device (under `wot:typing-speed-test`). */
export type TypingSpeedTestStorageT = {
    settings: TypingSpeedTestSettingsT;
    /** Finished tests, newest first, see TYPING_SPEED_TEST_HISTORY_LIMIT. */
    history: TypingSpeedTestHistoryItemT[];
    /** The visitor's own practice text ("custom" text type). */
    customText: string;
    /** Seconds typed per day (local date "YYYY-MM-DD"), oldest first, see TYPING_ACTIVITY_DAYS. */
    activity: TypingActivityDayT[];
}
