import { type FlagComponent, ES, GB, IQ, IR, RU } from "country-flag-icons/react/3x2"
import type { TypingSpeedTestSettingsT } from "../types"
import { cn } from "@/shared/lib/cn"

/** Flag of each test language (the same choices as the languages app and the language modal). */
const FLAGS: Record<TypingSpeedTestSettingsT["language"], FlagComponent> = {
    english: GB, arabic: IQ, persian: IR, russian: RU, spanish: ES,
}

/** Decorative flag next to a language name. */
export function TypingLanguageFlag({ language, className }: { language: TypingSpeedTestSettingsT["language"]; className?: string }) {
    const Flag = FLAGS[language]
    return <Flag aria-hidden className={cn("h-[18px] w-auto shrink-0 rounded-[2px] shadow-xs ring-1 ring-black/10", className)} />
}
