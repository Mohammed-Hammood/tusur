/** Fewest and most cities the matrix can have. */
export const TSP_MIN_CITIES = 3;
export const TSP_MAX_CITIES = 10;
export const TSP_DEFAULT_CITIES = 4;

/** City names: city 0 is A, city 1 is B... */
export const TSP_LETTERS: string[] = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

/** The value of a cell that has no direct road (infinity). */
export const TSP_INFINITY = "-1";

/** Classic example (the best route costs 80): the page opens with it so "Calculate" works at once. */
export const TSP_EXAMPLE_VALUES: string[] = [
    "-1", "10", "15", "20",
    "10", "-1", "35", "25",
    "15", "35", "-1", "30",
    "20", "25", "30", "-1",
];
