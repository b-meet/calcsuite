import type { SeededRandom } from './random';
import type { Grid } from './types';

/**
 * Solver shared by the grid puzzles. Cells are numbered left to right, top to
 * bottom. The numbers still possible in a cell are the bits of one integer: bit 0
 * is the lowest number the puzzle uses.
 */
export interface Rules {
    cells: number;
    /** How many different numbers there are. */
    values: number;
    /** Groups that hold every number once: rows, columns, boxes. */
    units: number[][];
    /** The puzzle's own clues. Removes numbers that can't fit and says whether it removed any. */
    narrow?: (options: number[]) => boolean;
}

const isSingle = (bits: number): boolean => bits !== 0 && (bits & (bits - 1)) === 0;

const countBits = (bits: number): number => {
    let count = 0;
    for (let rest = bits; rest; rest &= rest - 1) count++;
    return count;
};

export const allOptions = ({ cells, values }: Rules): number[] => new Array<number>(cells).fill((1 << values) - 1);

/** Applies the rules until nothing more follows from them. Returns false if they can't all be met. */
function deduce(options: number[], { units, values, narrow }: Rules): boolean {
    const every = (1 << values) - 1;

    for (;;) {
        let changed = false;

        for (const unit of units) {
            let once = 0;
            let twice = 0;
            let placed = 0;
            for (const cell of unit) {
                const bits = options[cell];
                twice |= once & bits;
                once |= bits;
                if (isSingle(bits)) {
                    if (placed & bits) return false;
                    placed |= bits;
                }
            }
            if (once !== every) return false;

            const onlyPlace = once & ~twice;
            for (const cell of unit) {
                const bits = options[cell];
                if (isSingle(bits)) continue;
                const next = bits & onlyPlace || bits & ~placed;
                if (next !== bits) {
                    options[cell] = next;
                    changed = true;
                }
            }
        }

        if (narrow?.(options)) changed = true;
        if (options.includes(0)) return false;
        if (!changed) return true;
    }
}

/**
 * Solves without ever guessing. Every step follows from the rules, so a grid it
 * completes has exactly one answer. Cells it can't settle keep several options.
 */
export function solveByLogic(start: number[], rules: Rules): { options: number[]; solved: boolean } {
    const options = [...start];
    const solved = deduce(options, rules) && options.every(isSingle);
    return { options, solved };
}

/** Finds up to `limit` answers by trial. With `rng` the order is shuffled, which makes random full grids. */
export function findSolutions(start: number[], rules: Rules, limit: number, rng?: SeededRandom): number[][] {
    const found: number[][] = [];
    const values = Array.from({ length: rules.values }, (_, i) => i);

    const search = (current: number[]) => {
        const options = [...current];
        if (!deduce(options, rules)) return;

        let best = -1;
        let fewest = Infinity;
        options.forEach((bits, cell) => {
            const count = countBits(bits);
            if (count > 1 && count < fewest) {
                fewest = count;
                best = cell;
            }
        });
        if (best === -1) {
            found.push(options);
            return;
        }

        for (const value of rng ? rng.shuffle(values) : values) {
            if (found.length === limit) return;
            if (!(options[best] & (1 << value))) continue;
            const next = [...options];
            next[best] = 1 << value;
            search(next);
        }
    };

    search(start);
    return found;
}

/** Turns solved options into rows of numbers. `lowest` is the number bit 0 stands for. */
export function toGrid(options: number[], size: number, lowest: number): number[][] {
    return Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => Math.log2(options[r * size + c]) + lowest));
}

/** Keeps only the listed cells of a solution. */
export function pickCells(solution: number[][], cells: Set<number>): Grid {
    return solution.map((row, r) => row.map((value, c) => (cells.has(r * row.length + c) ? value : null)));
}

export function rowsAndColumns(size: number): number[][] {
    const indices = Array.from({ length: size }, (_, i) => i);
    return [
        ...indices.map((r) => indices.map((c) => r * size + c)),
        ...indices.map((c) => indices.map((r) => r * size + c)),
    ];
}

/** Marks every number that appears twice in a unit. Returns whether there were any. */
export function markRepeats(grid: Grid, units: number[][], cells: Set<string>): boolean {
    const size = grid.length;
    let found = false;
    for (const unit of units) {
        for (const cell of unit) {
            const value = grid[Math.floor(cell / size)][cell % size];
            if (value === null) continue;
            const repeats = unit.some((other) => other !== cell && grid[Math.floor(other / size)][other % size] === value);
            if (repeats) {
                cells.add(`${Math.floor(cell / size)}-${cell % size}`);
                found = true;
            }
        }
    }
    return found;
}
