/** A tracker opened on this device (the "Recently visited" card of the progress tracker). */
export type TrackerHistoryItemT = {
    id: number
    /** The account the tracker belongs to: a shared device shows each account only its own trackers. */
    user_id: number
    title: string
    image?: string
    /** "Active", "Pending"... (when it was last opened). */
    status: string
    /** ISO date of the last time it was opened. */
    visited: string
}
