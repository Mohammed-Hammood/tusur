import { Endpoints } from "@/shared/constants"
import { savedId } from "./visitors-actions"

/**
 * What the browser reports about a visit, for the admins' statistics (backend/visitors/events.py):
 * page views with their visible time, Core Web Vitals and JavaScript errors. They wait in a queue and are sent
 * in small batches (every half minute, and when the tab is hidden or closed).
 */

export type PageViewEventT = { path: string; seconds: number; started_at: string }
export type WebVitalEventT = { path: string; name: (typeof VITALS)[number]; value: number; rating: string }
export type ClientErrorEventT = { path: string; message: string; source: string; line: number | null; column: number | null; stack: string }

/** The vitals the API keeps (Next.js also reports its own timings: they are ignored). */
export const VITALS = ["LCP", "INP", "CLS", "FCP", "TTFB"] as const
/** Limits of one request (the API's), and of the errors of one page load (an error in a loop is reported once). */
const MAX_PER_BATCH = { page_views: 50, vitals: 50, errors: 20 }
const MAX_ERRORS_PER_LOAD = 20
const STACK_LENGTH = 1500

const queue = { page_views: [] as PageViewEventT[], vitals: [] as WebVitalEventT[], errors: [] as ClientErrorEventT[] }
let errorsThisLoad = 0
/** The ids of the measures already queued: a listener registered twice (React's strict mode...) reports them twice. */
const vitalKeys = new Set<string>()

/** In production; in development only with NEXT_PUBLIC_VISITOR_EVENTS=1 (the local site may talk to the live API). */
export const visitEventsEnabled = (): boolean =>
    process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_VISITOR_EVENTS === "1"

export function queuePageView(event: PageViewEventT): void {
    if (event.seconds >= 1) queue.page_views.push(event)
}

/** `key`: what tells one measure from another (the metric and its value): one measure is kept once. */
export function queueVital(key: string, event: WebVitalEventT): void {
    if (vitalKeys.has(key)) return
    vitalKeys.add(key)
    queue.vitals.push(event)
}

export function queueError(event: ClientErrorEventT): void {
    if (errorsThisLoad >= MAX_ERRORS_PER_LOAD) return
    if (queue.errors.some(item => item.message === event.message && item.path === event.path)) return
    errorsThisLoad++
    queue.errors.push({ ...event, message: event.message.slice(0, 500), stack: event.stack.slice(0, STACK_LENGTH) })
}

/**
 * Sends what waits in the queue. `keepalive`: the request survives the page being closed.
 * Without the visitor's id (its first save is on its way) the events wait for the next time.
 */
export function flushVisitEvents(): void {
    const id = savedId()
    if (!id || (!queue.page_views.length && !queue.vitals.length && !queue.errors.length)) return
    const batch = {
        page_views: queue.page_views.splice(0, MAX_PER_BATCH.page_views),
        vitals: queue.vitals.splice(0, MAX_PER_BATCH.vitals),
        errors: queue.errors.splice(0, MAX_PER_BATCH.errors),
    }
    // a lost batch is not sent again: the statistics only need most of them
    void fetch(Endpoints.visitorEvents(id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch),
        keepalive: true,
    }).catch(() => undefined)
}
