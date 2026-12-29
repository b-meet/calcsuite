import { SeededRandom, todayInIndia } from './random';
import { allOptions, findSolutions, markRepeats, pickCells, rowsAndColumns, solveByLogic, toGrid, type Rules } from './solver';
import { cellKey, type Cell, type Check, type DailyPuzzle, type Grid } from './types';

/** A "less than" sign between two neighbours. */
export interface Sign {
    id: string;
    small: Cell;
    large: Cell;
}

export interface FutoshikiPuzzle extends DailyPuzzle {
    givens: Grid;
    signs: Sign[];
}

function rulesFor(size: number, signs: Sign[]): Rules {
    const pairs = signs.map(({ small, large }) => [small.r * size + small.c, large.r * size + large.c]);

    return {
        cells: size * size,
        values: size,
        units: rowsAndColumns(size),
        narrow: (options) => {
            let changed = false;
            for (const [small, large] of pairs) {
                if (!options[small] || !options[large]) return changed;
                const belowHighest = (1 << (31 - Math.clz32(options[large]))) - 1;
                const lowest = options[small] & -options[small];
                const aboveLowest = ~((lowest << 1) - 1);
                const nextSmall = options[small] & belowHighest;
                const nextLarge = options[large] & aboveLowest;
                if (nextSmall !== options[small] || nextLarge !== options[large]) changed = true;
                options[small] = nextSmall;
                options[large] = nextLarge;
            }
            return changed;
        },
    };
}

export function generateFutoshiki(size: number, date: string = todayInIndia()): FutoshikiPuzzle {
    const rng = new SeededRandom(`futoshiki/${date}/${size}`);
    const latin = rulesFor(size, []);
    const solution = toGrid(findSolutions(allOptions(latin), latin, 1, rng)[0], size, 1);

    let signs: Sign[] = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            for (const other of [{ r, c: c + 1 }, { r: r + 1, c }]) {
                if (other.r === size || other.c === size) continue;
                const isSmaller = solution[r][c] < solution[other.r][other.c];
                const [small, large] = isSmaller ? [{ r, c }, other] : [other, { r, c }];
                signs.push({ id: `${cellKey(r, c)}/${cellKey(other.r, other.c)}`, small, large });
            }
        }
    }

    const given = new Set<number>();
    const solve = () => solveByLogic(
        allOptions(latin).map((all, cell) => (given.has(cell) ? 1 << (solution[Math.floor(cell / size)][cell % size] - 1) : all)),
        rulesFor(size, signs),
    );

    // Print numbers only where the signs alone leave a choice.
    for (const cell of rng.shuffle([...latin.units.slice(0, size).flat()])) {
        const { solved, options } = solve();
        if (solved) break;
        if (options[cell] & (options[cell] - 1)) given.add(cell);
    }

    // Then drop signs that aren't needed, keeping enough to give the solver somewhere to start.
    const fewestSigns = Math.round(size * size * 0.45);
    for (const sign of rng.shuffle(signs)) {
        if (signs.length <= fewestSigns) break;
        const all = signs;
        signs = all.filter((other) => other !== sign);
        if (!solve().solved) signs = all;
    }

    return { date, size, solution, givens: pickCells(solution, given), signs };
}

export function checkFutoshiki({ size, signs }: FutoshikiPuzzle, grid: Grid): Check {
    const cells = new Set<string>();
    const clues = new Set<string>();
    const repeats = markRepeats(grid, rowsAndColumns(size), cells);

    for (const { id, small, large } of signs) {
        const low = grid[small.r][small.c];
        const high = grid[large.r][large.c];
        if (low === null || high === null || low < high) continue;
        clues.add(id);
        cells.add(cellKey(small.r, small.c));
        cells.add(cellKey(large.r, large.c));
    }

    return {
        cells,
        clues,
        reason: repeats ? 'The red numbers repeat in a row or column.'
            : clues.size > 0 ? 'The red sign must point at the smaller number.'
            : null,
    };
}
