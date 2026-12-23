import { moonShape } from "../lib/moon"

/** The moon of a Hijri day: day 1 is the new moon, day 15 the full moon. */
export function MoonPhase({ hijriDay }: { hijriDay: number }) {
    const { path, mirrored } = moonShape(hijriDay)

    return (
        <svg viewBox="0 0 14 14" className="size-3 shrink-0" aria-hidden>
            <circle cx="7" cy="7" r="6" fill="currentColor" opacity="0.2" />
            <path d={path} fill="currentColor" transform={mirrored ? "translate(14 0) scale(-1 1)" : undefined} />
        </svg>
    )
}
