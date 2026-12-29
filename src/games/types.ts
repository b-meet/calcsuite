export type Cell = { r: number; c: number };

/** What the player has filled in. `null` is an empty cell. */
export type Grid = (number | null)[][];

export interface DailyPuzzle {
    /** The day in India, as 2026-12-29. */
    date: string;
    size: number;
    solution: number[][];
    /** Numbers printed at the start, which the player can't change. */
    givens?: Grid;
}

/** The rules a grid breaks right now. It is solved when it is full and `reason` is null. */
export interface Check {
    /** Cells to show in red, as "r-c". */
    cells: Set<string>;
    /** Clues to show in red: a cage id, a sign or an edge number. */
    clues: Set<string>;
    /** One sentence for the player. Null when no rule is broken. */
    reason: string | null;
}

export const cellKey = (r: number, c: number): string => `${r}-${c}`;

export const isFull = (grid: Grid): boolean => grid.every((row) => row.every((value) => value !== null));
