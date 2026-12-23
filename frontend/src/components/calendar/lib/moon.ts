const SYNODIC_MONTH = 29.53
const RADIUS = 6

/**
 * The lit part of the moon on a Hijri day (the month starts at the new moon),
 * as an SVG path in a 14 x 14 box. Waning moons are drawn mirrored.
 */
export function moonShape(hijriDay: number): { path: string; mirrored: boolean } {
    const age = Math.min(Math.max(hijriDay - 1, 0), SYNODIC_MONTH)
    const phase = age / SYNODIC_MONTH
    const waxing = phase <= 0.5
    const fraction = waxing ? phase : 1 - phase
    const rx = RADIUS * Math.abs(Math.cos(2 * Math.PI * fraction))
    const sweep = fraction > 0.25 ? 1 : 0
    return {
        path: `M7 1A6 6 0 0 1 7 13A${rx.toFixed(2)} 6 0 0 ${sweep} 7 1Z`,
        mirrored: !waxing,
    }
}
