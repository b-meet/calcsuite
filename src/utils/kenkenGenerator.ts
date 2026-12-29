/**
 * Daily KenKen generator.
 *
 * 1. Builds a Latin square from the date, so everyone gets the same grid.
 * 2. Splits it into cages of 1-4 cells and gives each a sign and a target.
 * 3. Solves the result. While there is more than one answer, it cuts a cage in
 *    two where the answers differ, until exactly one is left.
 */

export type Operation = '+' | '-' | '*' | '/' | 'none';

export interface Cage {
    id: string;
    target: number;
    operation: Operation;
    cells: { r: number; c: number }[];
}

export interface KenKenPuzzle {
    date: string;
    size: number;
    solution: number[][];
    cages: Cage[];
}

// Simple seed-based random generator (Xorshift)
class SeededRandom {
    private seed: number;

    constructor(seed: string) {
        let h = 1779033703 ^ seed.length;
        for (let i = 0; i < seed.length; i++) {
            h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
            h = (h << 13) | (h >>> 19);
        }
        this.seed = h >>> 0;
    }

    next(): number {
        this.seed ^= this.seed << 13;
        this.seed ^= this.seed >>> 17;
        this.seed ^= this.seed << 5;
        return (this.seed >>> 0) / 4294967296;
    }

    shuffle<T>(array: T[]): T[] {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(this.next() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }
}

type Cell = Cage['cells'][number];

/** Change this when the generator changes, so grids saved for the old puzzle are dropped. */
const GENERATOR_VERSION = 2;

/** What the numbers in a cage make. `-` and `/` ignore the order. */
export function cageResult(operation: Operation, values: number[]): number {
    switch (operation) {
        case '+': return values.reduce((a, b) => a + b, 0);
        case '*': return values.reduce((a, b) => a * b, 1);
        case '-': return Math.abs(values[0] - values[1]);
        case '/': return Math.max(...values) / Math.min(...values);
        case 'none': return values[0];
    }
}

/** Identifies one day's puzzle, for matching a saved grid to it. */
export const puzzleId = (puzzle: KenKenPuzzle): string => `${puzzle.date}/v${GENERATOR_VERSION}`;

/** Every row is the first one moved along by a different amount, so no column can repeat a number. */
function buildLatinSquare(size: number, rng: SeededRandom): number[][] {
    const indices = Array.from({ length: size }, (_, i) => i);
    const symbols = rng.shuffle(indices);
    const rows = rng.shuffle(indices);
    const cols = rng.shuffle(indices);
    return rows.map((r) => cols.map((c) => symbols[(r + c) % size] + 1));
}

/** Random walks over the grid. Each cage is a path, so cutting it anywhere leaves two connected cages. */
function buildCagePaths(size: number, rng: SeededRandom): Cell[][] {
    const used = Array.from({ length: size }, () => Array(size).fill(false));
    const paths: Cell[][] = [];

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (used[r][c]) continue;

            const length = Math.floor(rng.next() * 3) + 2;
            const path: Cell[] = [{ r, c }];
            used[r][c] = true;

            while (path.length < length) {
                const last = path[path.length - 1];
                const free = [
                    { r: last.r + 1, c: last.c },
                    { r: last.r - 1, c: last.c },
                    { r: last.r, c: last.c + 1 },
                    { r: last.r, c: last.c - 1 },
                ].filter((cell) => cell.r >= 0 && cell.r < size && cell.c >= 0 && cell.c < size && !used[cell.r][cell.c]);
                if (free.length === 0) break;

                const next = free[Math.floor(rng.next() * free.length)];
                used[next.r][next.c] = true;
                path.push(next);
            }
            paths.push(path);
        }
    }
    return paths;
}

function makeCage(path: Cell[], solution: number[][], rng: SeededRandom): Cage {
    const values = path.map((cell) => solution[cell.r][cell.c]);
    let operation: Operation;

    if (values.length === 1) {
        operation = 'none';
    } else if (values.length === 2) {
        const options: Operation[] = ['+', '-', '*'];
        if (Number.isInteger(cageResult('/', values))) options.push('/');
        operation = options[Math.floor(rng.next() * options.length)];
    } else {
        operation = rng.next() > 0.6 ? '*' : '+';
    }

    return { id: '', target: cageResult(operation, values), operation, cells: path };
}

/** Every way to fill one cage so it meets its target, ignoring the rest of the grid. */
function cageFillings(cage: Cage, size: number): number[][] {
    const { cells, operation, target } = cage;
    const fillings: number[][] = [];
    const values: number[] = [];

    const place = (index: number) => {
        if (index === cells.length) {
            if (cageResult(operation, values) === target) fillings.push([...values]);
            return;
        }
        for (let value = 1; value <= size; value++) {
            const repeats = values.some((other, i) => other === value && (cells[i].r === cells[index].r || cells[i].c === cells[index].c));
            if (repeats) continue;
            values.push(value);
            place(index + 1);
            values.pop();
        }
    };

    place(0);
    return fillings;
}

/**
 * Finds up to two answers, always filling the cage with the fewest options left.
 * Returns null after `maxSteps`: a step count, not a time limit, so a slow phone
 * ends up with the same puzzle as a fast laptop.
 */
function findTwoSolutions(size: number, cages: Cage[], maxSteps: number): number[][][] | null {
    const fillings = cages.map((cage) => cageFillings(cage, size));
    const rows = new Array<number>(size).fill(0);
    const cols = new Array<number>(size).fill(0);
    const grid = Array.from({ length: size }, () => Array<number>(size).fill(0));
    const open = new Set(cages.keys());
    const found: number[][][] = [];
    let steps = 0;

    const search = () => {
        if (found.length === 2 || steps > maxSteps) return;
        steps++;
        if (open.size === 0) {
            found.push(grid.map((row) => [...row]));
            return;
        }

        let best = -1;
        let bestFits: number[][] = [];
        for (const index of open) {
            const { cells } = cages[index];
            const fits = fillings[index].filter((values) => values.every((value, i) => ((rows[cells[i].r] | cols[cells[i].c]) & (1 << value)) === 0));
            if (best === -1 || fits.length < bestFits.length) {
                best = index;
                bestFits = fits;
            }
            if (fits.length === 0) return;
        }

        const { cells } = cages[best];
        open.delete(best);
        for (const values of bestFits) {
            values.forEach((value, i) => {
                rows[cells[i].r] ^= 1 << value;
                cols[cells[i].c] ^= 1 << value;
                grid[cells[i].r][cells[i].c] = value;
            });
            search();
            values.forEach((value, i) => {
                rows[cells[i].r] ^= 1 << value;
                cols[cells[i].c] ^= 1 << value;
            });
        }
        open.add(best);
    };

    search();
    return steps > maxSteps && found.length < 2 ? null : found;
}

/** Today in India, as 2026-12-29. */
function todayInIndia(): string {
    return new Date().toLocaleDateString('en-GB', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).split('/').reverse().join('-');
}

export function generateDailyPuzzle(size: number, date: string = todayInIndia()): KenKenPuzzle {
    const rng = new SeededRandom(`${date}/${size}`);
    const solution = buildLatinSquare(size, rng);
    const cages = buildCagePaths(size, rng).map((path) => makeCage(path, solution, rng));

    // Every pass adds a cage, so this ends: at worst each cell is its own cage.
    for (;;) {
        const answers = findTwoSolutions(size, cages, 3000);
        if (answers?.length === 1) break;

        // Cut where the two answers differ. If the search gave up, cut the longest cage.
        const differs = (cell: Cell) => answers !== null && answers[0][cell.r][cell.c] !== answers[1][cell.r][cell.c];
        const candidates = cages.filter((cage) => cage.cells.length > 1 && (answers === null || cage.cells.some(differs)));
        const target = candidates.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
        const at = Math.floor(target.cells.length / 2);
        cages.splice(cages.indexOf(target), 1,
            makeCage(target.cells.slice(0, at), solution, rng),
            makeCage(target.cells.slice(at), solution, rng));
    }

    return {
        date,
        size,
        solution,
        // The clue is drawn in the first cell, so put the top-left one first.
        cages: cages.map((cage, index) => ({
            ...cage,
            id: `cage-${index}`,
            cells: [...cage.cells].sort((a, b) => a.r - b.r || a.c - b.c),
        })),
    };
}
