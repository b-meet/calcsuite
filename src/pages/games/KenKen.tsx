import { useState } from 'react';
import { Board } from '../../components/games/Board';
import { GameCell } from '../../components/games/GameCell';
import type { GuideContent } from '../../components/games/GameGuide';
import { GamePage } from '../../components/games/GamePage';
import { KenKenHelp } from '../../components/games/KenKenHelp';
import { KENKEN } from '../../games/catalog';
import { cageClue, checkKenKen, generateKenKen } from '../../games/kenken';
import { useDailyGame } from '../../games/useDailyGame';
import { cn } from '../../utils/cn';
import { isPrerender } from '../../utils/isPrerender';

const GUIDE: GuideContent = {
    rules: [
        'Fill the grid so every row and every column has each number once. A 5×5 grid uses 1 to 5.',
        'The heavy outlines are cages. The numbers in a cage must make the target in its corner, using the sign shown.',
        'In a subtraction or division cage, the order doesn’t matter: 5 and 2 make “3−” either way round.',
        'A number can repeat inside a cage, as long as the two are not in the same row or column.',
    ],
    tips: [
        { title: 'Single-cell cages first.', text: 'They give the answer away, and each one removes a number from its row and column.' },
        { title: 'Then cages with one possible pair.', text: 'In a 5×5 grid, “20×” with two cells can only be 4 and 5, and “3+” can only be 1 and 2.' },
        { title: 'Use pairs to rule things out.', text: 'If two cells in a row must be 1 and 2, nothing else in that row can be 1 or 2, even before you know which is which.' },
        { title: 'Add up a whole row.', text: 'Every row of a 5×5 grid totals 15. If the cages inside it add up to 12, the last cell is 3.' },
    ],
    faqs: [
        { question: 'Is there a new puzzle every day?', answer: 'Yes, at midnight India time, in 3×3, 5×5 and 8×8. Everyone gets the same grid on the same day, so you can compare times.' },
        { question: 'Why hasn’t my full grid ended the game?', answer: 'Something in it breaks a rule. Look for red: either a number repeats in a row or column, or a cage doesn’t make its target. Every puzzle has exactly one answer.' },
        { question: 'How is it different from Sudoku?', answer: 'Both forbid repeats in rows and columns. KenKen has no boxes and usually very few starting numbers. The arithmetic in the cages gives you the clues instead.' },
        { question: 'Which size should I start with?', answer: 'Try 3×3 to learn the rules. 5×5 is a good daily size, and 8×8 needs real elimination.' },
    ],
};

const VALUES: Record<string, number[]> = { 3: [1, 2, 3], 5: [1, 2, 3, 4, 5], 8: [1, 2, 3, 4, 5, 6, 7, 8] };
const create = (level: string) => generateKenKen(Number(level));

const VISITED_KEY = 'kenken-visited';

export function KenKen({ level }: { level: string }) {
    const game = useDailyGame({ info: KENKEN, level, create, check: checkKenKen, values: VALUES[level] });
    const [showHelp, setShowHelp] = useState(() => !isPrerender && !localStorage.getItem(VISITED_KEY));
    const { cages, size } = game.puzzle;
    const isLarge = size > 6;

    const cageAt = (r: number, c: number) => cages.find(({ cells }) => cells.some((cell) => cell.r === r && cell.c === c));

    const closeHelp = () => {
        localStorage.setItem(VISITED_KEY, 'true');
        setShowHelp(false);
    };

    return (
        <>
            <GamePage
                game={game}
                title="Daily KenKen Puzzle: 3×3, 5×5 and 8×8"
                description="A new KenKen every midnight in three sizes, each with exactly one answer. Clear marking of mistakes, notes, a timer and a daily streak."
                guide={GUIDE}
                onHelp={() => setShowHelp(true)}
            >
                <Board
                    size={size}
                    className={isLarge ? 'max-w-[520px]' : 'max-w-[440px]'}
                    isWall={(r, c, side) => cageAt(r, c) !== (side === 'right' ? cageAt(r, c + 1) : cageAt(r + 1, c))}
                >
                    {game.grid.flatMap((row, r) => row.map((_, c) => {
                        const cage = cageAt(r, c)!;
                        const isFirst = cage.cells[0].r === r && cage.cells[0].c === c;

                        return (
                            <GameCell
                                key={`${r}-${c}`}
                                game={game}
                                r={r}
                                c={c}
                                // On small cells the number sits below the clue instead of behind it.
                                className={isLarge ? 'items-end pb-[12%] sm:pb-[16%]' : undefined}
                                textClassName={isLarge ? 'text-lg leading-none sm:text-2xl sm:leading-none' : 'text-2xl sm:text-3xl'}
                            >
                                {isFirst && (
                                    <span
                                        className={cn(
                                            'pointer-events-none absolute left-[7%] top-[7%] font-bold leading-none',
                                            isLarge ? 'text-[9px] sm:text-[11px]' : 'text-[11px] sm:text-xs',
                                            game.check.clues.has(cage.id) ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300',
                                        )}
                                    >
                                        {cageClue(cage)}
                                    </span>
                                )}
                            </GameCell>
                        );
                    }))}
                </Board>
            </GamePage>

            {showHelp && <KenKenHelp onClose={closeHelp} />}
        </>
    );
}
