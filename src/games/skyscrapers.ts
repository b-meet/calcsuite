import { SeededRandom, todayInIndia } from './random';
import { allOptions, findSolutions, markRepeats, pickCells, rowsAndColumns, solveByLogic, toGrid, type Rules } from './solver';
import { cellKey, type Check, type DailyPuzzle, type Grid } from './types';

export type Side = 'top' | 'bottom' | 'left' | 'right';

/** The number outside the grid: how many towers you can see from there. */
export interface EdgeClue {
    id: string;
    side: Side;
    /** Row for left and right, column for top and bottom. */
    index: number;
    count: number;
}

export interface SkyscrapersPuzzle extends DailyPuzzle {
    givens: Grid;
    clues: EdgeClue[];
}

/** Cell numbers in the order you see them from that side. */
function lineOfSight(side: Side, index: number, size: number): number[] {
    const steps = Array.from({ length: size }, (_, i) => i);
    const line = side === 'left' || side === 'right'
        ? steps.map((c) => index * size + c)
        : steps.map((r) => r * size + index);
    return side === 'right' || side === 'bottom' ? line.reverse() : line;
}

/** A tower hides every shorter one behind it. */
export function countVisible(heights: number[]): number {
    let tallest = 0;
    let count = 0;
    for (const height of heights) {
        if (height <= tallest) continue;
        tallest = height;
        count++;
    }
    return count;
}

function permutations(values: number[]): number[][] {
    if (values.length === 0) return [[]];
    return values.flatMap((value) => permutations(values.filter((other) => other !== value)).map((rest) => [value, ...rest]));
}

function makeRules(size: number) {
    const orders = permutations(Array.from({ length: size }, (_, i) => i + 1));
    const byCount = Array.from({ length: size + 1 }, (_, count) => orders.filter((order) => countVisible(order) === count));
    const units = rowsAndColumns(size);

    return (clues: EdgeClue[]): Rules => {
        const views = clues.map(({ side, index, count }) => ({ line: lineOfSight(side, index, size), orders: byCount[count] }));

        return {
            cells: size * size,
            values: size,
            units,
            narrow: (options) => {
                let changed = false;
                for (const { line, orders: possible } of views) {
                    const next = new Array<number>(size).fill(0);
                    for (const order of possible) {
                        if (!order.every((height, i) => options[line[i]] & (1 << (height - 1)))) continue;
                        order.forEach((height, i) => { next[i] |= 1 << (height - 1); });
                    }
                    line.forEach((cell, i) => {
                        if (options[cell] !== next[i]) changed = true;
                        options[cell] = next[i];
                    });
                }
                return changed;
            },
        };
    };
}

export function generateSkyscrapers(size: number, date: string = todayInIndia()): SkyscrapersPuzzle {
    const rng = new SeededRandom(`skyscrapers/${date}/${size}`);
    const rulesFor = makeRules(size);
    const latin = rulesFor([]);
    const solution = toGrid(findSolutions(allOptions(latin), latin, 1, rng)[0], size, 1);
    const heights = solution.flat();

    let clues = (['top', 'bottom', 'left', 'right'] as const).flatMap((side) =>
        Array.from({ length: size }, (_, index): EdgeClue => ({
            id: `${side}-${index}`,
            side,
            index,
            count: countVisible(lineOfSight(side, index, size).map((cell) => heights[cell])),
        })));

    const given = new Set<number>();
    const solve = () => solveByLogic(
        heights.map((height, cell) => (given.has(cell) ? 1 << (height - 1) : (1 << size) - 1)),
        rulesFor(clues),
    );

    // Print heights only where the clues alone leave a choice.
    for (const cell of rng.shuffle([...heights.keys()])) {
        const { solved, options } = solve();
        if (solved) break;
        if (options[cell] & (options[cell] - 1)) given.add(cell);
    }

    // Then drop clues that aren't needed.
    const fewestClues = Math.round(size * 2.2);
    for (const clue of rng.shuffle(clues)) {
        if (clues.length <= fewestClues) break;
        const all = clues;
        clues = all.filter((other) => other !== clue);
        if (!solve().solved) clues = all;
    }

    return { date, size, solution, givens: pickCells(solution, given), clues };
}

const PLACE: Record<Side, (index: number) => string> = {
    top: (index) => `From above column ${index + 1}`,
    bottom: (index) => `From below column ${index + 1}`,
    left: (index) => `From the left of row ${index + 1}`,
    right: (index) => `From the right of row ${index + 1}`,
};

export function checkSkyscrapers({ size, clues }: SkyscrapersPuzzle, grid: Grid): Check {
    const cells = new Set<string>();
    const wrong = new Set<string>();
    let reason = markRepeats(grid, rowsAndColumns(size), cells) ? 'The red numbers repeat in a row or column.' : null;

    for (const { id, side, index, count } of clues) {
        const line = lineOfSight(side, index, size);
        const heights = line.map((cell) => grid[Math.floor(cell / size)][cell % size]);
        if (heights.some((height) => height === null)) continue;

        const visible = countVisible(heights as number[]);
        if (visible === count) continue;
        wrong.add(id);
        line.forEach((cell) => cells.add(cellKey(Math.floor(cell / size), cell % size)));
        reason ??= `${PLACE[side](index)} you can see ${visible} ${visible === 1 ? 'tower' : 'towers'}, not ${count}.`;
    }

    return { cells, clues: wrong, reason };
}
