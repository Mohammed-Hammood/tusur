"use client";

import { useMemo, useState } from "react";
import type { Attack, GroupKey } from "../types";
import { COMMON_PASSWORDS, DEFAULT_GROUPS } from "../constants";
import { buildCharset } from "../lib";

export type AttackKind = "dictionary" | "bruteforce" | "custom";

const dedupe = (s: string) => Array.from(new Set(s)).join("");

/** Holds the dictionary / brute-force / custom-chars settings and builds the Attack to run. */
export function useAttackConfig() {
    const [kind, setKind] = useState<AttackKind>("dictionary");

    // dictionary
    const [words, setWords] = useState(COMMON_PASSWORDS.join("\n"));

    // brute force (character groups + optional extras)
    const [groups, setGroups] = useState<Record<GroupKey, boolean>>(DEFAULT_GROUPS);
    const [extraChars, setExtraChars] = useState("");

    // custom: brute force over exactly the characters the user types (e.g. "a3ن")
    const [chosenChars, setChosenChars] = useState("");

    // shared by brute force and custom
    const [minLen, setMinLen] = useState(1);
    const [maxLen, setMaxLen] = useState(5);

    const toggleGroup = (g: GroupKey) => setGroups((prev) => ({ ...prev, [g]: !prev[g] }));

    const bruteCharset = useMemo(() => buildCharset(groups, extraChars), [groups, extraChars]);
    const customCharset = useMemo(() => dedupe(chosenChars), [chosenChars]);
    const wordCount = useMemo(() => words.split(/\r?\n/).filter((w) => w.trim()).length, [words]);

    const lengthsValid = maxLen >= minLen;
    const canStart =
        kind === "dictionary"
            ? wordCount > 0
            : kind === "bruteforce"
              ? bruteCharset.length > 0 && lengthsValid
              : customCharset.length > 0 && lengthsValid;

    const buildAttack = (): Attack => {
        if (kind === "dictionary") {
            return { kind: "dictionary", words: words.split(/\r?\n/).map((w) => w.trim()).filter(Boolean) };
        }
        const charset = kind === "custom" ? customCharset : bruteCharset;
        return { kind: "bruteforce", charset, minLen, maxLen };
    };

    return {
        kind, setKind,
        words, setWords, wordCount,
        groups, toggleGroup,
        extraChars, setExtraChars,
        chosenChars, setChosenChars, customCharset,
        minLen, setMinLen, maxLen, setMaxLen,
        bruteCharset, canStart, buildAttack,
    };
}

export type AttackConfig = ReturnType<typeof useAttackConfig>;
