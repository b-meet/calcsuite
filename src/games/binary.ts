import { SeededRandom, todayInIndia } from './random';
import { allOptions, findSolutions, pickCells, rowsAndColumns, solveByLogic, toGrid, type Rules } from './solver';
import { cellKey, type Check, type DailyPuzzle, type Grid } from './types';

export interface BinaryPuzzle extends DailyPuzzle {
    givens: Grid;
}

/** Every legal row, as the bits of one integer: as many 0s as 1s, and never three the same side by side. */
function legalLines(size: number): number[] {
    const lines: number[] = [];
    for (let ones = 0; ones < 1 << size; ones++) {
        const zeros = ~ones & ((1 << size) - 1);
        if (ones & (ones >> 1) & (ones >> 2) || zeros & (zeros >> 1) & (zeros >> 2)) continue;
        if (ones.toString(2).replaceAll('0', '').length === size / 2) lines.push(ones);
    }
    return lines;
}

function rulesFor(size: number): Rules {
    const lines = rowsAndColumns(size);
    const groups = [lines.slice(0, size), lines.slice(size)];
    const legal = legalLines(size);
    const every = (1 << size) - 1;

    return {
        cells: size * size,
        values: 2,
        units: [],
        narrow: (options) => {
            let changed = false;
            for (const group of groups) {
                // Finished lines, by their position in the group. No two rows may match, and no two columns.
                const finished = new Map<number, number>();

                for (const pass of ['finished', 'open'] as const) {
                    for (const [index, line] of group.entries()) {
                        let canBeOne = 0;
                        let canBeZero = 0;
                        line.forEach((cell, i) => {
                            if (options[cell] & 2) canBeOne |= 1 << i;
                            if (options[cell] & 1) canBeZero |= 1 << i;
                        });
                        const isFinished = (canBeOne & canBeZero) === 0;
                        if (pass === 'finished') {
                            if (isFinished) finished.set(index, canBeOne);
                            continue;
                        }

                        const taken = new Set([...finished].filter(([other]) => other !== index).map(([, ones]) => ones));
                        let ones = 0;
                        let zeros = 0;
                        for (const candidate of legal) {
                            if (candidate & ~canBeOne || ~candidate & every & ~canBeZero || taken.has(candidate)) continue;
                            ones |= candidate;
                            zeros |= ~candidate & every;
                        }
                        if (ones === canBeOne && zeros === canBeZero) continue;
                        changed = true;
                        line.forEach((cell, i) => { options[cell] = ((ones >> i) & 1) << 1 | ((zeros >> i) & 1); });
                        if ((ones | zeros) !== every) return true;
                    }
                }
            }
            return changed;
        },
    };
}

export function generateBinary(size: number, date: string = todayInIndia()): BinaryPuzzle {
    const rng = new SeededRandom(`binary/${date}/${size}`);
    const rules = rulesFor(size);
    const solution = toGrid(findSolutions(allOptions(rules), rules, 1, rng)[0], size, 0);
    const digits = solution.flat();
    const given = new Set(digits.keys());

    for (const cell of rng.shuffle([...given])) {
        given.delete(cell);
        const start = digits.map((digit, i) => (given.has(i) ? 1 << digit : 3));
        if (!solveByLogic(start, rules).solved) given.add(cell);
    }

    return { date, size, solution, givens: pickCells(solution, given) };
}

export function checkBinary({ size }: BinaryPuzzle, grid: Grid): Check {
    const cells = new Set<string>();
    let threes = false;
    let uneven = false;
    let twins = false;

    const lines = rowsAndColumns(size).map((line) => line.map((cell) => ({ r: Math.floor(cell / size), c: cell % size })));
    const mark = (line: { r: number; c: number }[]) => line.forEach(({ r, c }) => cells.add(cellKey(r, c)));

    lines.forEach((line, index) => {
        const digits = line.map(({ r, c }) => grid[r][c]);

        for (let i = 0; i + 2 < size; i++) {
            if (digits[i] !== null && digits[i] === digits[i + 1] && digits[i] === digits[i + 2]) {
                mark(line.slice(i, i + 3));
                threes = true;
            }
        }
        for (const digit of [0, 1]) {
            if (digits.filter((other) => other === digit).length > size / 2) {
                mark(line.filter((_, i) => digits[i] === digit));
                uneven = true;
            }
        }
        if (digits.includes(null)) return;

        // Compare rows with rows and columns with columns.
        const group = index < size ? lines.slice(0, size) : lines.slice(size);
        const same = group.filter((other) => other !== line && other.every(({ r, c }, i) => grid[r][c] === digits[i]));
        if (same.length > 0) {
            mark(line);
            twins = true;
        }
    });

    return {
        cells,
        clues: new Set(),
        reason: threes ? 'Three of the same number are side by side.'
            : uneven ? 'A row or column has too many of the red number.'
            : twins ? 'Two rows or two columns are exactly the same.'
            : null,
    };
}
