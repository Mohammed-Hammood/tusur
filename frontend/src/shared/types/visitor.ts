

type UserT = {
    id: number;
    email: string;
    is_admin: boolean;
    is_staff: boolean;
    is_active: boolean;
    first_name: string;
    last_name: string;
}

/**
 * What the device knows about its visitor (saved under `wot:visitor`, sent to the API as the visitor's `state`).
 * The place, the device and the visits are worked out by the API; the mini-apps keep their own data.
 */
export type VisitorTypes = {
    /** Until the first-visit theme picker was shown. */
    firstVisit: boolean;
    /** Pages opened on this device (the "recent apps" cards). */
    visited_pages: {
        path: string;
        first_time_visited_at: string;
        last_time_visited_at: string;
        times: number;
    }[];
    /** The account logged in on this device. */
    user?: null | UserT;
}


/** Colors of the code editor: the user picks one. */
export type HtmlCompilerThemeT = "dark" | "light"


export type CalculatorModeT = "standard" | "scientific"
export type CalculatorAngleT = "deg" | "rad"




export type VisitorsFiltersTypes = {
    limit: number;
    query: string;
    page: number;
    order: "id" | "-id";
    category: string;
    /** ISO country code; "" = every country. */
    country: string;
    /** "desktop" | "mobile" | "tablet" | "bot"; "" = every device. */
    device: string;
}








