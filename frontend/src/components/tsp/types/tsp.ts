/** What the solver found (`explored` and `ms` are missing for a result restored from the history). */
export type TSPResultT = {
    /** City indices from the start city back to it: [0, 2, 1, 0]. */
    final_path: number[];
    minimum_cost: number;
    explored?: number;
    ms?: number;
}

/** Why the matrix cannot be calculated yet. */
export type TSPProblemT = {
    /** Cells (indices in the flat matrix) that are empty. */
    empty: number[];
    /** Cells with something that is not a number >= 0 or -1. */
    invalid: number[];
}

export type TSPStatusT = "idle" | "invalid" | "no_route" | "solved";
