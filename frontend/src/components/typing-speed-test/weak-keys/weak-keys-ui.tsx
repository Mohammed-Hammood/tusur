"use client"
import { useTranslation } from "react-i18next"
import type { TypingSpeedTestSettingsT } from "../types"
import { missesByKey } from "../lib"
import { Keyboard } from "../keyboard"

type Props = {
    language: TypingSpeedTestSettingsT["language"]
    misses: Record<string, number>
    /** The most missed characters with their counts. */
    weakKeys: [string, number][]
}

/** Five steps of one hue: more mistakes, darker key (the count is written on the key too). */
const HEAT = ["bg-red-500/15", "bg-red-500/30", "bg-red-500/45", "bg-red-500/65", "bg-red-600/85 text-white"]

/** The missed keys of the test: the top ones as key caps and every one on the keyboard of the language. */
export function WeakKeys({ language, misses, weakKeys }: Props) {
    const { t } = useTranslation()
    const keys = missesByKey(misses, language)
    const max = Math.max(1, ...Object.values(keys))
    const keyName = (char: string) => (char === " " ? t("key_space") : char === "\n" ? t("key_enter") : char)
    const heat = (count: number) => HEAT[Math.min(HEAT.length - 1, Math.floor(((count - 1) / max) * HEAT.length))]
    const charOf = (key: string, special: boolean) => (!special ? key : key === "space" ? " " : key === "enter" ? "\n" : null)

    return (
        <div className="flex flex-col gap-3">
            <ul className="flex flex-wrap justify-center gap-2" aria-label={t("weak_keys_title")}>
                {weakKeys.map(([char, count]) => (
                    <li key={char} className="flex items-center gap-1.5 rounded-lg border border-solid border-border bg-muted/40 px-2.5 py-1">
                        <kbd className="min-w-6 rounded border border-solid border-border bg-card px-1.5 text-center font-mono text-base font-semibold shadow-xs">
                            {keyName(char)}
                        </kbd>
                        <span className="text-xs text-muted-foreground">{t("misses_count", { count })}</span>
                    </li>
                ))}
            </ul>

            <Keyboard
                language={language}
                look={(key, special) => {
                    const char = charOf(key, special)
                    const count = char === null ? 0 : keys[char] ?? 0
                    return count ? { className: heat(count), badge: count, title: `${keyName(char!)}: ${t("misses_count", { count })}` } : undefined
                }}
            />
        </div>
    )
}
