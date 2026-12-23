import type { TypingSpeedTestSettingsT } from "../types";

export const TYPING_MINUTES = [1, 2, 3, 4, 5]
export const TYPING_LANGUAGES: TypingSpeedTestSettingsT["language"][] = ["english", "arabic", "persian", "russian", "spanish"]
/** Languages written from right to left. */
export const TYPING_RTL_LANGUAGES: TypingSpeedTestSettingsT["language"][] = ["arabic", "persian"]
export const TYPING_TEXT_TYPES: TypingSpeedTestSettingsT["textType"][] = ["all", "text", "common", "numbers", "symbols", "code", "quotes", "custom"]
/** Text types without levels (the level list is disabled for them). */
export const TYPING_TYPES_WITHOUT_LEVEL: TypingSpeedTestSettingsT["textType"][] = ["quotes", "custom"]
/** Lengths of a word-count test. */
export const TYPING_WORDS = [25, 50, 100]
/** Daily goals in minutes (0: no goal). */
export const TYPING_DAILY_GOALS = [0, 5, 10, 15, 30]
/** Seconds of the 3-2-1 before a test. */
export const TYPING_COUNTDOWN_SECONDS = 3
/** Levels in the order of the list: 0 easy, 2 medium, 1 difficult (saved settings and history keep their numbers). */
export const TYPING_LEVELS = [0, 2, 1]

export const TYPING_FONT_SIZE = { min: 14, max: 48, step: 1 }
export const TYPING_TEXT_LINES = { min: 3, max: 10, step: 1 }
export const TYPING_MAX_WIDTH = { min: 600, max: 1000, step: 10 }

/** CSS colors the text may be written in. The label is the translation key `color_<value>`. */
export const TYPING_FONT_COLORS = ["black", "white", "dimgray", "red", "crimson", "darkred", "brown", "green", "darkgreen", "teal", "blue", "darkblue"]
/** CSS colors of the text area. The label is the translation key `color_<value>`. */
export const TYPING_BACKGROUND_COLORS = ["white", "beige", "lightyellow", "lightgreen", "lightblue", "lightpink", "lightgray", "black"]

/** The newest typing tests kept on the device. */
export const TYPING_SPEED_TEST_HISTORY_LIMIT = 50;
/** Days of typing time kept (daily goal and streak). */
export const TYPING_ACTIVITY_DAYS = 60;
/** Longest custom practice text (characters). */
export const TYPING_CUSTOM_TEXT_MAX = 5000;

/** The settings of a first visit (and what "Reset" brings back). */
export const TYPING_DEFAULT_SETTINGS: TypingSpeedTestSettingsT = {
    textSize: 'normal',
    maxWidth: 750,
    language: "english",
    fontColor: "black",
    fontSize: 30,
    fontFamily: "times new roman",
    backgroundColor: "white",
    textType: "all",
    category: "all",
    level: 0,
    textLines: 4,
    minutes: 1,
    mode: "time",
    words: 50,
    stopOnError: false,
    noBackspace: false,
    countdown: false,
    showKeyboard: false,
    dailyGoal: 0,
}
