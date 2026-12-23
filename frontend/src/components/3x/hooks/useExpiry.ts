"use client"
import { useEffect, useState } from "react"

const RETRY_MS = 3000

/**
 * Seconds left until `expiresAt` (null when there is none), ticking every second.
 * At 0 `onExpired` runs (pass a stable function): the server expires a match when it is asked about it,
 * so the page asks again - every few seconds while the match is still open (the clocks can differ a little).
 * The answer replaces `expiresAt` or ends the match, which stops the asking.
 */
export function useExpiry(expiresAt: string | null | undefined, onExpired: () => void): number | null {
    const [now, setNow] = useState(() => Date.now())
    const target = expiresAt ? Date.parse(expiresAt) : null

    useEffect(() => {
        if (target === null) return
        const tick = () => setNow(Date.now())
        tick()
        const timer = setInterval(tick, 1000)
        return () => clearInterval(timer)
    }, [target])

    const left = target === null ? null : Math.max(0, Math.ceil((target - now) / 1000))
    const expired = left === 0

    useEffect(() => {
        if (!expired) return
        onExpired()
        const retry = setInterval(onExpired, RETRY_MS)
        return () => clearInterval(retry)
    }, [expired, target, onExpired])

    return left
}

/** 125 -> "2:05" */
export const formatCountdown = (seconds: number): string =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
