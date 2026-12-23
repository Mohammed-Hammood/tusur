import { ApiError, request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { VisitorTypes } from "@/shared/types"

/** The id the API gave to this device's visitor (a secret uuid), kept on the device. */
const VISITOR_ID_KEY = "visitor:id"

/** The id of this device's visitor, or null before the API gave one (the first save). */
export const savedId = (): string | null => {
    try {
        return localStorage.getItem(VISITOR_ID_KEY)
    } catch {
        return null
    }
}

const saveId = (id: string): void => {
    try {
        localStorage.setItem(VISITOR_ID_KEY, id)
    } catch {
        // storage blocked: a new visitor is created on the next visit
    }
}

/** The IANA time zone of the browser ("Asia/Baghdad"); the API keeps it for the admins. */
const timeZone = (): string => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""
    } catch {
        return ""
    }
}

/**
 * Where a new visit starts and comes from (the admins' statistics): the page, the referring site, utm_source,
 * and the display of the device (window size, touch or mouse, dark or light, the languages).
 */
const visitStart = () => ({
    page: window.location.pathname,
    referrer: document.referrer,
    source: new URLSearchParams(window.location.search).get("utm_source") ?? "",
    viewport_width: Math.round(window.innerWidth),
    viewport_height: Math.round(window.innerHeight),
    pointer: window.matchMedia("(pointer: coarse)").matches ? "touch" : "mouse",
    color_scheme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    site_language: document.documentElement.lang.slice(0, 5),
    browser_language: navigator.language.slice(0, 35),
})

/**
 * Sends the data of the visitor (visited pages, the account) to the API: the first time a new visitor is
 * created (POST /visitors) and its id kept on the device, then its state is saved (PUT /visitors/<id>).
 * `newVisit` counts a visit (the first save of each page load).
 */
export async function sendVisitor(visitor: VisitorTypes, token: string | null, newVisit = false): Promise<void> {
    const id = savedId()
    if (id) {
        try {
            await request<unknown>(Endpoints.visitor(id, newVisit), { method: "PUT", body: { state: visitor, timezone: timeZone(), ...(newVisit ? visitStart() : {}) }, token })
            return
        } catch (error) {
            // deleted by an admin (404), or the id of another account (403): this device starts a new visitor
            if (!(error instanceof ApiError && (error.status === 404 || error.status === 403 || error.status === 422))) throw error
        }
    }
    const created = await request<{ id: string }>(Endpoints.visitors, { method: "POST", body: { state: visitor, timezone: timeZone(), ...visitStart() }, token })
    saveId(created.id)
}
