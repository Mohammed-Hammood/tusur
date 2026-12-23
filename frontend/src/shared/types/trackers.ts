import { ImageTypes } from "./images";

export type StatusTypes = "Pending" | "Active" | "Completed" | "Closed";

/** What a tracker follows: the keys of the API. Only their labels are translated (`tracker_type_*`). */
export type TrackerTypeT = "subject" | "goal" | "language" | "skill" | "work" | "project" | "habit" | "course";
export type TrackerTypeFilterT = TrackerTypeT | "all";

export interface TrackerTypes {
    id: number;
    title: string;
    type: TrackerTypeT;
    user: number;
    image: ImageTypes;
    description: string;
    update: string;
    timestamp: string;
    is_quote_visible: boolean;
    quote_pinned: boolean;
    quote_id: number;
    quote_category: string;
    quote_language: string;
    status: StatusTypes;
    add_to_progress:boolean;
    /** New API: the tracker is archived (hidden from the list). */
    archived?: boolean;
}

export interface TaskTypes {
    id: number;
    timestamp: string;
    status:  StatusTypes  | "All";
    user?: number;
    tracker: TrackerTypes | number;
    title: string;
    end: string;
    color: string;
    note: string;
    milliseconds: number;
    enabled: boolean;
    archived: boolean;
    start: string;
    active: boolean;
    update: string;
}
export type StatusFilterTypes = StatusTypes | "All";

export interface TrackersFiltersTypes {
    /** "-id" newest created first, "id" oldest first, "-update" the last updated first. */
    order: "id" | "-id" | "-update";
    status: StatusFilterTypes;
    type: TrackerTypeFilterT;
    page: number;
    query: string;
    limit: number;
}


export interface TasksFiltersT {
    /** "-id" newest created first, "id" oldest first, "-update" the last updated first. */
    order: "id" | "-id" | "-update";
    page: number;
    query: string;
    limit: number;
    archived: boolean
    status: StatusFilterTypes
}