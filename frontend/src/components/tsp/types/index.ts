export * from "./tsp";

/** One saved calculation (saved on this device under `wot:tsp`). */
export type TSPMatrixTypes = {
    final_path: number[]
    minimum_cost: number
    matrix_values: string[]
    id: string;
    created: string;
    cities_number: number;
    updated: string;
}
