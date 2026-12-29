import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface BoardProps {
    size: number;
    className?: string;
    /** Whether the line to the right of a cell, or below it, is a heavy one. */
    isWall?: (r: number, c: number, side: 'right' | 'below') => boolean;
    children: ReactNode;
}

/**
 * A framed square grid. The lines are drawn over the cells in one go, because
 * borders on neighbouring cells leave notches where a heavy line meets a light one.
 */
export function Board({ size, className, isWall = () => false, children }: BoardProps) {
    let light = '';
    let heavy = '';
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (c < size - 1) {
                const line = `M${c + 1} ${r}v1`;
                if (isWall(r, c, 'right')) heavy += line;
                else light += line;
            }
            if (r < size - 1) {
                const line = `M${c} ${r + 1}h1`;
                if (isWall(r, c, 'below')) heavy += line;
                else light += line;
            }
        }
    }

    return (
        <div className={cn('mx-auto w-full overflow-hidden rounded-lg border-[3px] border-slate-800 dark:border-slate-400', className)}>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
                {children}
                <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 h-full w-full fill-none">
                    <path d={light} vectorEffect="non-scaling-stroke" strokeWidth={1} className="stroke-slate-300 dark:stroke-slate-700" />
                    <path d={heavy} vectorEffect="non-scaling-stroke" strokeWidth={3} strokeLinecap="square" className="stroke-slate-800 dark:stroke-slate-400" />
                </svg>
            </div>
        </div>
    );
}
