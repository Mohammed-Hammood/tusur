"use client"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useReportWebVitals } from "next/web-vitals"
import type { NextWebVitalsMetric } from "next/app"
import { flushVisitEvents, queueError, queuePageView, queueVital, visitEventsEnabled, VITALS } from "./visit-events"

/** How often the waiting events are sent while the tab is open. */
const FLUSH_MS = 30_000

/** The path of the page now, without the query (it can hold search text) and the fragment. */
const currentPath = (): string => window.location.pathname

/**
 * One function for the whole app: Next.js registers the web-vitals listeners again whenever it changes. The key is
 * the metric and its value, not web-vitals' id: a second registration (StrictMode in development) gives its copy of a
 * measure another id.
 */
function reportVital(metric: NextWebVitalsMetric): void {
    if (!visitEventsEnabled() || !(VITALS as readonly string[]).includes(metric.name)) return
    queueVital(`${metric.name}:${metric.value}`, {
        path: currentPath(),
        name: metric.name as (typeof VITALS)[number],
        value: Math.max(0, metric.value),
        rating: (metric as { rating?: string }).rating ?? "good",
    })
}

/**
 * Reports the visit to the API for the admins' statistics (see visit-events.ts):
 * - a page view per path, with the time the page was visible (a hidden tab does not count);
 * - the Core Web Vitals Next.js measures;
 * - the JavaScript errors that reach the window.
 */
export function useVisitEvents(): void {
    const enabled = visitEventsEnabled()
    const pathname = usePathname()

    useReportWebVitals(reportVital)

    // the page being seen: when it was opened, its visible time so far and since when it is visible again
    const page = useRef<{ path: string; startedAt: Date; visibleMs: number; visibleSince: number | null } | null>(null)

    const closePage = () => {
        const current = page.current
        if (!current) return
        const visibleMs = current.visibleMs + (current.visibleSince === null ? 0 : performance.now() - current.visibleSince)
        queuePageView({ path: current.path, seconds: Math.round(visibleMs / 1000), started_at: current.startedAt.toISOString() })
        page.current = null
    }

    // a new path: the previous page view ends, the new one starts
    useEffect(() => {
        if (!enabled) return
        closePage()
        page.current = {
            path: currentPath(),
            startedAt: new Date(),
            visibleMs: 0,
            visibleSince: document.visibilityState === "visible" ? performance.now() : null,
        }
    }, [pathname, enabled])

    useEffect(() => {
        if (!enabled) return
        const onVisibility = () => {
            const current = page.current
            if (document.visibilityState === "hidden") {
                if (current && current.visibleSince !== null) {
                    current.visibleMs += performance.now() - current.visibleSince
                    current.visibleSince = null
                }
                flushVisitEvents()
            } else if (current && current.visibleSince === null) {
                current.visibleSince = performance.now()
            }
        }
        // closing the tab or leaving the site ends the page view
        const onPageHide = () => {
            closePage()
            flushVisitEvents()
        }
        const onError = (event: ErrorEvent) => {
            // "Script error." of other origins carries nothing useful
            if (!event.message || event.message === "Script error.") return
            queueError({
                path: currentPath(),
                message: event.message,
                source: event.filename ?? "",
                line: event.lineno || null,
                column: event.colno || null,
                stack: event.error instanceof Error ? event.error.stack ?? "" : "",
            })
        }
        const onRejection = (event: PromiseRejectionEvent) => {
            const reason = event.reason
            const message = reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason ?? "")
            if (!message) return
            queueError({ path: currentPath(), message, source: "", line: null, column: null, stack: reason instanceof Error ? reason.stack ?? "" : "" })
        }

        document.addEventListener("visibilitychange", onVisibility)
        window.addEventListener("pagehide", onPageHide)
        window.addEventListener("error", onError)
        window.addEventListener("unhandledrejection", onRejection)
        const timer = setInterval(flushVisitEvents, FLUSH_MS)
        return () => {
            document.removeEventListener("visibilitychange", onVisibility)
            window.removeEventListener("pagehide", onPageHide)
            window.removeEventListener("error", onError)
            window.removeEventListener("unhandledrejection", onRejection)
            clearInterval(timer)
        }
    }, [enabled])
}
