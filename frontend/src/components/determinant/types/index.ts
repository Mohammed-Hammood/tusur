// Types used only by the determinant mini-app.

export type DeterminantHistoryItemT = {
    id: string;
    /** Matrix size (n x n). */
    size: number;
    /** The cells, row by row, as they were typed. */
    values: string[];
    /** The determinant, already rounded. */
    result: number;
    /** ISO date of the calculation. */
    created: string;
}

/** What is saved on this device (under `wot:determinant`). */
export type DeterminantStorageT = {
    history: DeterminantHistoryItemT[];
    /** Size of the matrix shown on the page. */
    size: number;
}
