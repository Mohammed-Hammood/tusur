/** One free RSS/Atom feed of the news app (no API key). */
export type NewsFeedT = { id: string; name: string; url: string }

/** How one feed answered the last time it was read. */
export type NewsSourceStatusT = {
    id: string
    name: string
    /** It answered with articles this time. */
    ok: boolean
    /** It did not answer, and its articles are the last ones read from it. */
    stale: boolean
    count: number
}
