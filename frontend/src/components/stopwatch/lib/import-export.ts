import { createTimer, MAX_LOCAL_SESSIONS, MAX_TIMERS, stopped, type TimerSessionT, type TimerT } from "./timers"

const NAME_MAX_LENGTH = 50
/** A hex color, or a color name of older versions ("darkblue"): the same rule as the API. */
const COLOR = /^([a-z]{1,30}|#[0-9a-fA-F]{6})$/

/** The JSON file of "Download JSON": the timers with their history, importable on any device or account. */
export function downloadTimers(timers: TimerT[]): void {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    const fileName = `timers-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
    // a running timer is saved stopped, with the time it shows now
    const at = Date.now()
    const data = timers.map((timer) => {
        const { id: _id, active: _active, ...saved } = stopped(timer, at, false)
        return saved
    })
    const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }))
    const anchor = document.createElement("a")
    anchor.href = href
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(href)
}

const num = (value: unknown, max: number): number =>
    typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value))) : 0

function toSessions(value: unknown): TimerSessionT[] {
    if (!Array.isArray(value)) return []
    return value
        .filter((s): s is TimerSessionT =>
            !!s && typeof s.start === "string" && typeof s.end === "string" && typeof s.ms === "number" && !Number.isNaN(Date.parse(s.start))
        )
        .slice(0, MAX_LOCAL_SESSIONS)
}

/**
 * The timers of a JSON file (an export of this page, from any version, or the timers of the API).
 * Unknown fields are dropped, values are checked; throws `ImportError` when nothing can be read.
 */
export function parseTimersFile(text: string): TimerT[] {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new ImportError("import_error_not_json")
    }
    const list = Array.isArray(data) ? data : (data as { timers?: unknown; items?: unknown })?.timers ?? (data as { items?: unknown })?.items
    if (!Array.isArray(list)) throw new ImportError("import_error_no_timers")

    const timers = list
        .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
        .map((item, i) => {
            const kind = item.kind === "countdown" ? "countdown" : "stopwatch"
            const durationMs = kind === "countdown" ? num(item.durationMs ?? item.duration_ms, 1000 * 3600_000) : 0
            const color = typeof item.color === "string" && COLOR.test(item.color) ? item.color : "#000000"
            const msec = num(item.msec ?? item.elapsed_ms, 100_000 * 3600_000)
            return createTimer({
                name: typeof item.name === "string" ? item.name.trim().slice(0, NAME_MAX_LENGTH) : "",
                color,
                kind,
                durationMs,
                msec: kind === "countdown" ? Math.min(msec, durationMs) : msec,
                addToTotal: typeof item.addToTotal === "boolean" ? item.addToTotal : item.add_to_total !== false,
                sessions: toSessions(item.sessions),
            }, Date.now() + i)
        })
        // a countdown without a duration cannot run
        .filter((timer) => timer.kind !== "countdown" || timer.durationMs >= 1000)

    if (timers.length === 0) throw new ImportError("import_error_no_timers")
    if (timers.length > MAX_TIMERS) throw new ImportError("import_error_too_many")
    return timers
}

/** `message` is a key of stopwatch.json. */
export class ImportError extends Error {}
