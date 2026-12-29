import { SeededRandom, todayInIndia } from './random';
import { allOptions, findSolutions, markRepeats, pickCells, rowsAndColumns, solveByLogic, toGrid, type Rules } from './solver';
import type { Check, DailyPuzzle, Grid } from './types';

export type SudokuLevel = 'easy' | 'medium' | 'hard';

export interface SudokuPuzzle extends DailyPuzzle {
    givens: Grid;
}

const SIZE = 9;

const boxes = Array.from({ length: SIZE }, (_, box) =>
    Array.from({ length: SIZE }, (_, i) => {
        const r = Math.floor(box / 3) * 3 + Math.floor(i / 3);
        const c = (box % 3) * 3 + (i % 3);
        return r * SIZE + c;
    }));

const RULES: Rules = { cells: SIZE * SIZE, values: SIZE, units: [...rowsAndColumns(SIZE), ...boxes] };

/** How many numbers are printed at the start. */
const GIVENS: Record<SudokuLevel, number> = { easy: 40, medium: 32, hard: 26 };

const optionsFor = (solution: number[][], given: Set<number>): number[] =>
    allOptions(RULES).map((all, cell) => (given.has(cell) ? 1 << (solution[Math.floor(cell / SIZE)][cell % SIZE] - 1) : all));

/**
 * Easy and medium can be finished by spotting the only place for a number or the
 * only number for a cell. Hard still has one answer, but needs more than that.
 */
export function generateSudoku(level: SudokuLevel, date: string = todayInIndia()): SudokuPuzzle {
    const rng = new SeededRandom(`sudoku/${date}/${level}`);
    let puzzle: SudokuPuzzle | undefined;

    for (let attempt = 0; attempt < 20; attempt++) {
        const solution = toGrid(findSolutions(allOptions(RULES), RULES, 1, rng)[0], SIZE, 1);
        const given = new Set(solution.flat().keys());

        for (const cell of rng.shuffle([...given])) {
            if (given.size <= GIVENS[level]) break;
            given.delete(cell);
            const options = optionsFor(solution, given);
            const fair = level === 'hard'
                ? findSolutions(options, RULES, 2).length === 1
                : solveByLogic(options, RULES).solved;
            if (!fair) given.add(cell);
        }

        puzzle = { date, size: SIZE, solution, givens: pickCells(solution, given) };
        if (level !== 'hard' || !solveByLogic(optionsFor(solution, given), RULES).solved) break;
    }

    return puzzle!;
}

export function checkSudoku(_puzzle: SudokuPuzzle, grid: Grid): Check {
    const cells = new Set<string>();
    const repeats = markRepeats(grid, RULES.units, cells);
    return { cells, clues: new Set(), reason: repeats ? 'The red numbers repeat in a row, column or box.' : null };
}
