import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { updateStreakAndGetNew } from '../utils/streak';
import type { GameInfo } from './catalog';
import { emptyNotes, loadProgress, puzzleId, saveProgress } from './progress';
import { isFull, type Cell, type Check, type DailyPuzzle, type Grid } from './types';

interface Options<P extends DailyPuzzle> {
    info: GameInfo;
    level: string;
    create: (level: string) => P;
    check: (puzzle: P, grid: Grid) => Check;
    /** The numbers a player can enter. */
    values: number[];
}

/** One level of one daily puzzle. Give the component that calls this a `key` per level, so each starts clean. */
export function useDailyGame<P extends DailyPuzzle>({ info, level, create, check, values }: Options<P>) {
    const [puzzle] = useState(() => create(level));
    const id = puzzleId(info, puzzle.date);
    const { size, givens } = puzzle;

    const [saved] = useState(() => loadProgress(info, level, id, size));
    const [grid, setGrid] = useState<Grid>(() =>
        saved?.grid ?? givens ?? Array.from({ length: size }, () => Array(size).fill(null)));
    const [notes, setNotes] = useState(() => saved?.notes ?? emptyNotes(size));
    const [elapsed, setElapsed] = useState(saved?.elapsed ?? 0);
    const [isSolved, setIsSolved] = useState(saved?.solved ?? false);
    const [hasStarted, setHasStarted] = useState(saved !== null);
    const [selected, setSelected] = useState<Cell | null>(null);
    const [isNoting, setIsNoting] = useState(false);

    const result = useMemo(() => check(puzzle, grid), [check, puzzle, grid]);

    // The clock stops when the puzzle is solved, and waits while the tab is hidden.
    useEffect(() => {
        if (!hasStarted || isSolved) return;
        const timer = setInterval(() => {
            if (!document.hidden) setElapsed((seconds) => seconds + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [hasStarted, isSolved]);

    useEffect(() => {
        if (hasStarted) saveProgress(info, level, id, { grid, notes, elapsed, solved: isSolved });
    }, [hasStarted, info, level, id, grid, notes, elapsed, isSolved]);

    const isGiven = useCallback((r: number, c: number) => (givens?.[r][c] ?? null) !== null, [givens]);

    const select = useCallback((cell: Cell) => {
        if (isSolved) return;
        setSelected(cell);
        setHasStarted(true);
    }, [isSolved]);

    const setCell = useCallback(({ r, c }: Cell, value: number | null) => {
        if (isSolved || isGiven(r, c)) return;
        const next = grid.map((row) => [...row]);
        next[r][c] = value;
        setGrid(next);
        setNotes((all) => all.map((row, i) => (i === r ? row.map((bits, j) => (j === c ? 0 : bits)) : row)));

        if (!isFull(next) || check(puzzle, next).reason !== null) return;
        setIsSolved(true);
        setSelected(null);
        updateStreakAndGetNew();
        confetti({ particleCount: 200, spread: 80, origin: { y: 0.6 }, colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'] });
    }, [isSolved, isGiven, grid, check, puzzle]);

    /** A number from the pad or keyboard. `null` clears the cell. */
    const enter = useCallback((value: number | null) => {
        if (!selected) return;
        const { r, c } = selected;
        if (isNoting && value !== null) {
            if (grid[r][c] === null) {
                setNotes((all) => all.map((row, i) => (i === r ? row.map((bits, j) => (j === c ? bits ^ (1 << value) : bits)) : row)));
            }
            return;
        }
        setCell(selected, value);
    }, [selected, isNoting, grid, setCell]);

    useEffect(() => {
        if (!selected || isSolved) return;
        const steps: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        const clamp = (n: number) => Math.min(size - 1, Math.max(0, n));

        const onKey = (event: KeyboardEvent) => {
            // Leave typing in the search box and browser shortcuts alone.
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;

            const step = steps[event.key];
            if (step) {
                event.preventDefault();
                setSelected({ r: clamp(selected.r + step[0]), c: clamp(selected.c + step[1]) });
            } else if (event.key === 'Backspace' || event.key === 'Delete') {
                enter(null);
            } else if (/^\d$/.test(event.key) && values.includes(Number(event.key))) {
                enter(Number(event.key));
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selected, isSolved, size, values, enter]);

    return {
        info, level, puzzle, values, grid, notes, elapsed, selected, isSolved, isNoting,
        check: result,
        /** Why a full grid isn't solved yet. */
        problem: !isSolved && isFull(grid) ? result.reason : null,
        isRunning: hasStarted && !isSolved,
        isGiven, select, setCell, enter,
        toggleNoting: () => setIsNoting((on) => !on),
    };
}

/** What the board components need, whichever puzzle it is. */
export type DailyGame<P extends DailyPuzzle = DailyPuzzle> = ReturnType<typeof useDailyGame<P>>;
