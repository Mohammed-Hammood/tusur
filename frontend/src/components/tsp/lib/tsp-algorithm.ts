export type TSPSolution = {
    /** City indices, starting and ending at the start city: [0, 2, 1, 3, 0]. */
    final_path: number[];
    minimum_cost: number;
    /** How many partial routes the search looked at (smaller = better pruning). */
    explored: number;
}

/** Costs are rounded so decimals do not show float noise (0.1 + 0.2 = 0.3). */
const round = (value: number): number => Math.round(value * 1e6) / 1e6;

/**
 * Traveling Salesman Problem - branch and bound.
 *
 * `matrix[i][j]` is the cost to go from city i to city j.
 * A negative value (-1) means there is no direct road (infinity); the diagonal is ignored.
 *
 * The search goes city by city from `start`. A branch is cut as soon as
 * "cost so far + the cheapest way out of every city that still has to be left"
 * cannot beat the best full route found so far.
 *
 * Returns null when no route visits every city once and comes back to the start.
 */
export function solveTSP(matrix: number[][], start: number = 0): TSPSolution | null {
    const n = matrix.length;
    if (n === 0 || start < 0 || start >= n) return null;
    if (n === 1) return { final_path: [start, start], minimum_cost: 0, explored: 1 };

    const cost = (from: number, to: number): number => {
        const value = matrix[from]?.[to];
        return from === to || typeof value !== "number" || !Number.isFinite(value) || value < 0 ? Infinity : value;
    };

    // The cheapest road that leaves each city. A city without any road makes the problem impossible.
    const cheapestOut: number[] = Array.from({ length: n }, (_, from) => {
        let min = Infinity;
        for (let to = 0; to < n; to++) min = Math.min(min, cost(from, to));
        return min;
    });
    if (cheapestOut.some(value => value === Infinity)) return null;

    // Every city also needs a road into it.
    for (let to = 0; to < n; to++) {
        let hasRoadIn = false;
        for (let from = 0; from < n; from++) if (cost(from, to) !== Infinity) { hasRoadIn = true; break; }
        if (!hasRoadIn) return null;
    }

    // Neighbours sorted by price: cheap routes are found first, so more branches are cut.
    const neighbours: number[][] = Array.from({ length: n }, (_, from) =>
        Array.from({ length: n }, (_, to) => to)
            .filter(to => to !== from && cost(from, to) !== Infinity)
            .sort((a, b) => cost(from, a) - cost(from, b))
    );

    const visited: boolean[] = Array(n).fill(false);
    const path: number[] = Array(n).fill(-1);
    let best = Infinity;
    let bestPath: number[] = [];
    let explored = 0;

    // Sum of the cheapest exit of every city that is not left yet (all unvisited cities).
    let remainingBound = cheapestOut.reduce((sum, value) => sum + value, 0) - cheapestOut[start];

    const search = (level: number, last: number, weight: number): void => {
        explored++;

        if (level === n) {
            const back = cost(last, start);
            if (back !== Infinity && weight + back < best) {
                best = weight + back;
                bestPath = [...path, start];
            }
            return;
        }

        for (const next of neighbours[last]) {
            if (visited[next]) continue;

            const nextWeight = weight + cost(last, next);
            const nextBound = remainingBound - cheapestOut[next];

            // Even the cheapest possible rest of the route is not better than the best one: cut the branch.
            if (nextWeight + nextBound + (level + 1 < n ? 0 : cheapestOut[next]) >= best) continue;

            visited[next] = true;
            path[level] = next;
            const saved = remainingBound;
            remainingBound = nextBound;

            search(level + 1, next, nextWeight);

            remainingBound = saved;
            visited[next] = false;
        }
    };

    visited[start] = true;
    path[0] = start;
    search(1, start, 0);

    if (best === Infinity) return null;
    return { final_path: bestPath, minimum_cost: round(best), explored };
}
