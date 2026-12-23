import { request, type AuthQueryCtx } from "@/shared/api/request"
import type { BackendPageT } from "@/shared/api/backend"
import { Endpoints } from "@/shared/constants"
import type { VisitorTypes } from "@/shared/types"

/** A visitor of the admin page: the device's saved data (`state`) and what the API knows about it. */
export type AdminVisitorT = VisitorTypes & {
    /** The id of the visitor in the API (a uuid). */
    uuid: string
    visits: number
    /** The account the device logged in with, if any. */
    user_email: string | null
    user_agent: string
    /** When the device was first and last seen (ISO dates). */
    timestamp: string
    update: string
    /** Worked out by the API from the requests (admins only): see backend/visitors/insights.py. */
    insights: VisitorInsightsT
    /** The display of the device at its latest visit (null: no visit recorded). */
    last_visit: LastVisitT | null
}

export type LastVisitT = {
    started_at: string
    landing_page: string
    source: string
    viewport_width: number | null
    viewport_height: number | null
    /** "touch" | "mouse" | "" */
    pointer: string
    /** "dark" | "light" | "" */
    color_scheme: string
    site_language: string
    browser_language: string
}

/** Where and on what the visitor was seen last (empty strings when unknown). */
export type VisitorInsightsT = {
    /** ISO country code, from the IP address (the address itself is not kept). */
    country: string
    region: string
    city: string
    browser: string
    os: string
    /** "desktop" | "mobile" | "tablet" | "bot" */
    device: string
    /** First language of the browser ("ar-IQ"). */
    language: string
    /** IANA time zone ("Asia/Baghdad"). */
    timezone: string
}

/** Visitors per country and per device (GET /admin/visitors/summary): the options of the filters. */
export type VisitorsSummaryT = {
    total: number
    countries: { value: string; count: number }[]
    devices: { value: string; count: number }[]
}

type BackendAdminVisitorT = VisitorInsightsT & {
    id: string
    state: Partial<VisitorTypes>
    visits: number
    created_at: string
    last_seen_at: string
    user_id: number | null
    user_email: string | null
    user_agent: string
    last_visit: LastVisitT | null
}

export type VisitorsResponse = {
    visitors: AdminVisitorT[]
    visitors_count: number
    total_visitors_without_filters: number
}

/** A saved state is sent by the browser and may miss parts: the card checks the lists and objects it reads. */
const toAdminVisitor = (v: BackendAdminVisitorT): AdminVisitorT => ({
    ...(v.state as VisitorTypes),
    visited_pages: Array.isArray(v.state?.visited_pages) ? v.state.visited_pages : [],
    timestamp: v.created_at,
    update: v.last_seen_at,
    uuid: v.id,
    visits: v.visits,
    user_email: v.user_email,
    user_agent: v.user_agent,
    last_visit: v.last_visit ?? null,
    insights: {
        country: v.country ?? "", region: v.region ?? "", city: v.city ?? "", browser: v.browser ?? "",
        os: v.os ?? "", device: v.device ?? "", language: v.language ?? "", timezone: v.timezone ?? "",
    },
})

/** The visitors list of the admin page (GET /visitors/admin/list). */
export const fetchVisitors = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<VisitorsResponse> => {
    const page = await request<BackendPageT<BackendAdminVisitorT>>(queryKey[0], { token, signal })
    return { visitors: page.items.map(toAdminVisitor), visitors_count: page.count, total_visitors_without_filters: page.count }
}

/** Visitors per country and per device, for the filters (admins). */
export const fetchVisitorsSummary = ({ queryKey, token, signal }: AuthQueryCtx): Promise<VisitorsSummaryT> =>
    request<VisitorsSummaryT>(queryKey[0], { token, signal })

/** A count of one value (a country code, a device, a page...); "" = unknown (or direct, for the sources). */
export type CountT = { value: string; count: number }

/** Visits of the last `days` days (GET /admin/visitors/stats). */
export type VisitStatsT = {
    days: number
    visits: number
    /** Different visitors in the period. */
    visitors: number
    new_visitors: number
    /** Every day of the period, oldest first. */
    per_day: { date: string; visits: number; visitors: number; new_visitors: number }[]
    countries: CountT[]
    devices: CountT[]
    browsers: CountT[]
    systems: CountT[]
    /** Landing pages. */
    pages: CountT[]
    /** utm_source or the referring site; "" = direct. */
    sources: CountT[]
    /** Width of the window: "phone" (<640), "tablet" (<1024), "laptop" (<1440), "desktop"; "" = unknown. */
    viewports: CountT[]
    /** "touch" | "mouse" */
    pointers: CountT[]
    /** "dark" | "light" (the system preference) */
    color_schemes: CountT[]
    site_languages: CountT[]
    browser_languages: CountT[]
    /** The most seen pages, with their visible time (seconds). */
    page_views: { path: string; views: number; seconds: number; average_seconds: number }[]
}

/** One Core Web Vital: its 75th percentile (ms; CLS: a score) and how many measures were good / ... / poor. */
export type VitalSummaryT = {
    name: "LCP" | "INP" | "CLS" | "FCP" | "TTFB"
    samples: number
    p75: number
    good: number
    needs_improvement: number
    poor: number
}

/** Core Web Vitals of the last `days` days (GET /admin/visitors/vitals). */
export type WebVitalsStatsT = {
    days: number
    overall: VitalSummaryT[]
    pages: { path: string; samples: number; vitals: VitalSummaryT[] }[]
}

export const fetchWebVitals = ({ queryKey, token, signal }: AuthQueryCtx): Promise<WebVitalsStatsT> =>
    request<WebVitalsStatsT>(queryKey[0], { token, signal })

/** One JavaScript error message: how often, for how many visitors, and the details of its latest occurrence. */
export type ClientErrorGroupT = {
    message: string
    count: number
    visitors: number
    first_seen: string
    last_seen: string
    path: string
    source: string
    line: number | null
    column: number | null
    stack: string
    browser: string
    os: string
}

export const fetchClientErrors = async ({ queryKey, token, signal }: AuthQueryCtx): Promise<{ items: ClientErrorGroupT[]; count: number }> =>
    request<BackendPageT<ClientErrorGroupT>>(queryKey[0], { token, signal })

/** Deletes the errors with this message (fixed), or every error (admins). */
export const deleteClientErrors = (message: string, token: string | null): Promise<unknown> =>
    request<unknown>(Endpoints.adminClientErrorsDelete(message), { method: "DELETE", token })

export const fetchVisitStats = ({ queryKey, token, signal }: AuthQueryCtx): Promise<VisitStatsT> =>
    request<VisitStatsT>(queryKey[0], { token, signal })
