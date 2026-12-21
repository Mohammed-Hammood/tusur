


export type VisitorTypes = {
    id: number;
    visitor_id: number;
    timestamp: string;
    update: string;
    firstVisit: boolean;
    visitor:string;
    visited_pages: {
        path: string;
        first_time_visited_at: string;
        last_time_visited_at: string;
        times: number;
    }[];
    /** Articles opened on this device, newest first (see ARTICLES_HISTORY_LIMIT). */
    articles_history?: ArticleHistoryItemT[];
    /** Trackers opened on this device, newest first (see TRACKERS_HISTORY_LIMIT); each one belongs to an account. The key keeps its old name: it is saved on the devices. */
    goals_history?: TrackerHistoryItemT[];
    settings: SettingsT;
}

/** An article in the "Recently read" list of the article page. */
export type ArticleHistoryItemT = {
    id: number;
    title: string;
    /** Address of the article page (without the locale). */
    path: string;
    image?: string;
    /** The article's own language: its title is shown in its direction. */
    language?: LocaleT;
    /** ISO date of the last time it was opened. */
    opened: string;
}

/** A tracker opened on this device (the "Recently visited" card of the progress tracker). */
export type TrackerHistoryItemT = {
    id: number;
    /** The account the tracker belongs to: a shared device shows each account only its own trackers. */
    user_id: number;
    title: string;
    image?: string;
    /** "Active", "Pending"... (when it was last opened). */
    status: string;
    /** ISO date of the last time it was opened. */
    visited: string;
}
