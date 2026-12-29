import { Binary, Brain, Building2, ChevronsLeftRight, Grid3x3, type LucideIcon } from 'lucide-react';

export interface GameInfo {
    /** Also the prefix for what is saved in the browser, so don't rename one. */
    slug: string;
    name: string;
    path: string;
    icon: LucideIcon;
    /** The rule in one line, shown above the board. */
    rule: string;
    /** For cards that link to the game. */
    summary: string;
    /** The query parameter that picks the level. */
    param: 'size' | 'level';
    levels: { id: string; label: string }[];
    defaultLevel: string;
    /** Raise this when the generator changes, so grids saved for the old puzzle are dropped. */
    version: number;
}

const sizes = (...list: number[]) => list.map((size) => ({ id: String(size), label: `${size}×${size}` }));

export const KENKEN: GameInfo = {
    slug: 'kenken',
    name: 'KenKen',
    path: '/brain-training/kenken/',
    icon: Brain,
    rule: 'No repeats in a row or column, and every cage makes its target.',
    summary: 'Fill the grid so the numbers in every cage add, subtract, multiply or divide to its target.',
    param: 'size',
    levels: sizes(3, 5, 8),
    defaultLevel: '5',
    version: 2,
};

export const SUDOKU: GameInfo = {
    slug: 'sudoku',
    name: 'Sudoku',
    path: '/brain-training/sudoku/',
    icon: Grid3x3,
    rule: 'Every row, column and 3×3 box holds 1 to 9 once.',
    summary: 'The classic nine by nine, with notes. Easy, medium and hard, each with exactly one answer.',
    param: 'level',
    levels: [{ id: 'easy', label: 'Easy' }, { id: 'medium', label: 'Medium' }, { id: 'hard', label: 'Hard' }],
    defaultLevel: 'easy',
    version: 1,
};

export const FUTOSHIKI: GameInfo = {
    slug: 'futoshiki',
    name: 'Futoshiki',
    path: '/brain-training/futoshiki/',
    icon: ChevronsLeftRight,
    rule: 'No repeats in a row or column. Each sign points at the smaller number.',
    summary: 'Almost no numbers to start with. The “less than” signs between cells tell you the rest.',
    param: 'size',
    levels: sizes(4, 5, 6),
    defaultLevel: '5',
    version: 1,
};

export const SKYSCRAPERS: GameInfo = {
    slug: 'skyscrapers',
    name: 'Skyscrapers',
    path: '/brain-training/skyscrapers/',
    icon: Building2,
    rule: 'No repeats in a row or column. Edge numbers say how many towers you can see from there.',
    summary: 'Place towers so the right number can be seen from each side. Tall ones hide short ones.',
    param: 'size',
    levels: sizes(4, 5, 6),
    defaultLevel: '4',
    version: 1,
};

export const BINARY: GameInfo = {
    slug: 'binary',
    name: 'Binary Puzzle',
    path: '/brain-training/binary-puzzle/',
    icon: Binary,
    rule: 'As many 0s as 1s in each line, never three the same side by side, and no two lines alike.',
    summary: 'Only 0s and 1s, and still tricky: never three in a row, and every line has to balance.',
    param: 'size',
    levels: sizes(6, 8, 10),
    defaultLevel: '6',
    version: 1,
};

export const GAMES: GameInfo[] = [KENKEN, SUDOKU, FUTOSHIKI, SKYSCRAPERS, BINARY];

export const levelPath = (game: GameInfo, level: string): string => `${game.path}?${game.param}=${level}`;
