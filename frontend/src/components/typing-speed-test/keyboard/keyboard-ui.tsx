"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import type { TypingSpeedTestSettingsT } from "../types"
import { cn } from "@/shared/lib/cn"
import { KEYBOARD_ROWS } from "../lib"

/** Look of one key: its classes, a small badge (a count) and a tooltip. */
export type KeyLookT = { className?: string; badge?: ReactNode; title?: string }

/** Keys that are not characters. */
export type SpecialKeyT = "space" | "enter" | "shift"

type Props = {
    language: TypingSpeedTestSettingsT["language"]
    /** Look of a character key ("a") or of a special key. */
    look: (key: string | SpecialKeyT, special: boolean) => KeyLookT | undefined
    /** Show the two Shift keys (the on-screen keyboard; the heatmap has no use for them). */
    withShift?: boolean
    className?: string
}

const KEY = "relative flex h-7 items-center justify-center rounded border border-solid border-border text-xs transition-colors duration-100 sm:h-8"
const IDLE = "bg-card text-muted-foreground"

function Key({ label, look, className }: { label: ReactNode; look?: KeyLookT; className?: string }) {
    return (
        <span title={look?.title} className={cn(KEY, look?.className ?? IDLE, className)}>
            {label}
            {look?.badge !== undefined && (
                <span className="absolute -inset-e-1 -top-1.5 rounded-full bg-card px-1 text-[9px] font-semibold leading-tight text-red-700 ring-1 ring-red-500/40">{look.badge}</span>
            )}
        </span>
    )
}

/** The keyboard of a language (keys without Shift), drawn left to right like the real one. Decorative: hidden from screen readers. */
export function Keyboard({ language, look, withShift = false, className }: Props) {
    const { t } = useTranslation()
    const rows = KEYBOARD_ROWS[language]
    const special = (key: SpecialKeyT) => look(key, true)

    return (
        <div dir="ltr" className={cn("flex select-none flex-col items-center gap-1", className)} aria-hidden>
            {rows.map((row, r) => (
                <div key={row} className="flex gap-1" style={{ marginInlineStart: withShift ? 0 : `${r * 0.6}rem` }}>
                    {withShift && r === 3 && <Key label={t("key_shift")} look={special("shift")} className="w-14 text-[10px]" />}
                    {Array.from(row).map((char) => <Key key={char} label={char} look={look(char, false)} className="w-7 sm:w-8" />)}
                    {r === 2 && <Key label={t("key_enter")} look={special("enter")} className="w-14 text-[10px]" />}
                    {withShift && r === 3 && <Key label={t("key_shift")} look={special("shift")} className="w-14 text-[10px]" />}
                </div>
            ))}
            <Key label={t("key_space")} look={special("space")} className="mt-0.5 w-48 text-[10px]" />
        </div>
    )
}
