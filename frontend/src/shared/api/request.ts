import type { QueryFunctionContext } from "@tanstack/react-query"

/** What a React Query `queryFn` receives (only the parts the fetchers use). */
export type QueryCtx = Pick<QueryFunctionContext<string[]>, "queryKey" | "signal">

/** `QueryCtx` plus the token of the logged in user (for the endpoints that need `Authorization`). */
export type AuthQueryCtx = QueryCtx & { token: string | null }

const messageOf = (body: unknown, status: number): string => {
    if (typeof body === "string") return body
    if (body && typeof body === "object") {
        const data = body as Record<string, unknown>
        for (const key of ["error", "message", "detail"]) {
            if (typeof data[key] === "string") return data[key] as string
        }
        // validation errors (422): `{ detail: [{ loc, msg }] }` -> the first message
        const first = Array.isArray(data.detail) ? (data.detail[0] as { msg?: unknown } | undefined) : undefined
        if (first && typeof first.msg === "string") return first.msg
    }
    return `Request failed with status ${status}`
}

/** Thrown by `request` when the API answers with an error status. `body` is the parsed JSON the API sent. */
export class ApiError extends Error {
    readonly status: number
    readonly body: unknown
    /** The URL that answered (tells which API it was: the token is only valid on the new one). */
    readonly url: string

    constructor(status: number, body: unknown, url = "") {
        super(messageOf(body, status))
        this.name = "ApiError"
        this.status = status
        this.body = body
        this.url = url
    }
}

type RequestOptions = Omit<RequestInit, "body" | "headers"> & {
    /** Sent as `Authorization: Token <token>` when it is set. */
    token?: string | null
    /**
     * Sent as JSON, or as it is when it is a `FormData` (file uploads: the browser sets the multipart Content-Type).
     * `Content-Type` is added only when there is a JSON body, so plain GETs stay "simple" CORS requests.
     */
    body?: unknown
    headers?: Record<string, string>
    /**
     * For the endpoints that answer HTTP 200 and put the real status in the JSON (`{ status: 200, ... }`):
     * anything but `status === 200` in the body throws an `ApiError` with that status and the body.
     */
    checkBodyStatus?: boolean
}

const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "").replace(/\/+$/, "")

/**
 * On the server, the address of the API it can reach: `API_URL` (e.g. http://api:8000/api in docker compose,
 * where the public address goes through nginx on the host) replaces the public one. Query keys keep the public
 * URL, so what the server prefetches is what the browser looks for.
 */
const serverSideURL = (url: string): string => {
    const internal = typeof window === "undefined" ? process.env.API_URL?.replace(/\/+$/, "") : undefined
    return internal && PUBLIC_API_URL && url.startsWith(PUBLIC_API_URL) ? internal + url.slice(PUBLIC_API_URL.length) : url
}

/**
 * The one place where the app calls `fetch` for JSON endpoints: parses the JSON, adds the token and
 * throws an `ApiError` (never a bare string/object) when the response is not ok.
 * It has no dependencies, so it is safe in server components (layout prefetch) and in client code.
 */
export async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const { token, body, headers, checkBodyStatus, ...init } = options
    const isForm = typeof FormData !== "undefined" && body instanceof FormData
    const hasJsonBody = body !== undefined && !isForm

    const res = await fetch(serverSideURL(url), {
        ...init,
        body: isForm ? body : hasJsonBody ? JSON.stringify(body) : undefined,
        headers: {
            ...(hasJsonBody ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Token ${token}` } : {}),
            ...headers,
        },
    })

    // 204 No Content (deletes, "mark as read"...): nothing to parse.
    if (res.status === 204) return undefined as T

    const data: unknown = await res.json().catch(() => null)

    if (!res.ok) throw new ApiError(res.status, data, url)
    // A successful answer that is not JSON is a broken response, not an empty result.
    if (data === null) throw new ApiError(res.status, "invalid_json", url)

    if (checkBodyStatus) {
        const bodyStatus = (data as { status?: unknown }).status
        if (bodyStatus !== 200) throw new ApiError(typeof bodyStatus === "number" ? bodyStatus : res.status, data, url)
    }

    return data as T
}
