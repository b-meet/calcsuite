import { useEffect, useRef, type ReactNode } from 'react';
import { cellKey } from '../../games/types';
import type { DailyGame } from '../../games/useDailyGame';
import { cn } from '../../utils/cn';

interface GameCellProps {
    game: DailyGame;
    r: number;
    c: number;
    /** Borders and shape. */
    className?: string;
    textClassName?: string;
    /** Extra markup in the cell, such as a cage's target. */
    children?: ReactNode;
    /** Tinted because it shares a line with the selected cell. */
    isRelated?: boolean;
    /** Tapping steps through the numbers instead of only selecting. */
    tapToChange?: boolean;
}

export function GameCell({ game, r, c, className, textClassName, children, isRelated = false, tapToChange = false }: GameCellProps) {
    const ref = useRef<HTMLButtonElement>(null);
    const { grid, notes, values, selected, isSolved, check, puzzle } = game;

    const value = grid[r][c];
    const isGiven = game.isGiven(r, c);
    const isSelected = selected?.r === r && selected?.c === c;
    const isWrong = check.cells.has(cellKey(r, c));
    const noted = values.filter((number) => notes[r][c] & (1 << number));

    // Keeps Enter and Tab with the cell the arrow keys moved to.
    useEffect(() => {
        if (isSelected) ref.current?.focus({ preventScroll: true });
    }, [isSelected]);

    const handleClick = () => {
        game.select({ r, c });
        if (!tapToChange || isGiven) return;
        const next = value === null ? 0 : values.indexOf(value) + 1;
        game.setCell({ r, c }, values[next] ?? null);
    };

    return (
        <button
            ref={ref}
            type="button"
            disabled={isSolved}
            onClick={handleClick}
            aria-label={`Row ${r + 1}, column ${c + 1}: ${value ?? 'empty'}${isGiven ? ', printed' : ''}`}
            className={cn(
                'relative flex aspect-square min-w-0 items-center justify-center p-0 font-bold leading-none select-none transition-colors duration-150 focus:outline-none',
                isSelected ? 'bg-blue-100 ring-[3px] ring-inset ring-blue-500 dark:bg-blue-900/50'
                    : isWrong ? 'bg-red-50 dark:bg-red-950/40'
                    : isRelated ? 'bg-slate-100 dark:bg-slate-800/70'
                    : isGiven ? 'bg-slate-50 dark:bg-slate-800/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
                className,
            )}
        >
            {children}
            {value !== null ? (
                <span
                    className={cn(
                        isWrong ? 'text-red-600 dark:text-red-400'
                            : isGiven || !puzzle.givens ? 'text-slate-900 dark:text-white'
                            : 'text-blue-600 dark:text-blue-400',
                        textClassName,
                    )}
                >
                    {value}
                </span>
            ) : noted.length > 0 && (
                <span aria-hidden="true" className="absolute inset-x-0.5 bottom-0.5 flex flex-wrap justify-center gap-x-1 text-[9px] font-semibold leading-[1.15] text-slate-500 dark:text-slate-400 sm:text-[11px]">
                    {noted.map((number) => <span key={number}>{number}</span>)}
                </span>
            )}
        </button>
    );
}
