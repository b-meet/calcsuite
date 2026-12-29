import type { GameInfo } from './catalog';
import { todayInIndia } from './random';
import type { Grid } from './types';

/** What is kept in the browser for one level of one game. */
export interface Progress {
    grid: Grid;
    /** Pencil marks: one integer per cell, where bit n means the number n is noted. */
    notes: number[][];
    elapsed: number;
    solved: boolean;
}

const key = (game: GameInfo, level: string, name: string): string => `${game.slug}-${level}-${name}`;

const isSquare = (value: unknown, size: number): boolean =>
    Array.isArray(value) && value.length === size && value.every((row) => Array.isArray(row) && row.length === size);

/** Names one day's puzzle. Progress saved for any other puzzle is ignored. */
export const puzzleId = (game: GameInfo, date: string): string => `${date}/v${game.version}`;

export function loadProgress(game: GameInfo, level: string, id: string, size: number): Progress | null {
    try {
        if (localStorage.getItem(key(game, level, 'date')) !== id) return null;
        const grid = JSON.parse(localStorage.getItem(key(game, level, 'grid')) ?? 'null');
        const notes = JSON.parse(localStorage.getItem(key(game, level, 'notes')) ?? 'null');
        if (!isSquare(grid, size)) return null;
        return {
            grid,
            notes: isSquare(notes, size) ? notes : emptyNotes(size),
            elapsed: Number(localStorage.getItem(key(game, level, 'elapsed'))) || 0,
            solved: localStorage.getItem(key(game, level, 'solved')) === 'true',
        };
    } catch {
        return null;
    }
}

export function saveProgress(game: GameInfo, level: string, id: string, { grid, notes, elapsed, solved }: Progress): void {
    try {
        localStorage.setItem(key(game, level, 'date'), id);
        localStorage.setItem(key(game, level, 'grid'), JSON.stringify(grid));
        localStorage.setItem(key(game, level, 'notes'), JSON.stringify(notes));
        localStorage.setItem(key(game, level, 'elapsed'), String(elapsed));
        localStorage.setItem(key(game, level, 'solved'), String(solved));
    } catch {
        // Storage is full or blocked. The game still works, it just won't be remembered.
    }
}

export const emptyNotes = (size: number): number[][] => Array.from({ length: size }, () => Array<number>(size).fill(0));

export function isSolvedToday(game: GameInfo, level: string): boolean {
    try {
        return localStorage.getItem(key(game, level, 'date')) === puzzleId(game, todayInIndia())
            && localStorage.getItem(key(game, level, 'solved')) === 'true';
    } catch {
        return false;
    }
}
