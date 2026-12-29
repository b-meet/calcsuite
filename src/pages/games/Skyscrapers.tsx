import { Fragment } from 'react';
import { Board } from '../../components/games/Board';
import { GameCell } from '../../components/games/GameCell';
import type { GuideContent } from '../../components/games/GameGuide';
import { GamePage } from '../../components/games/GamePage';
import { SKYSCRAPERS } from '../../games/catalog';
import { checkSkyscrapers, generateSkyscrapers, type Side } from '../../games/skyscrapers';
import { useDailyGame } from '../../games/useDailyGame';
import { cn } from '../../utils/cn';

const GUIDE: GuideContent = {
    rules: [
        'Every cell is a tower, and its number is the height. In a 4×4 grid, each row and column has towers of height 1, 2, 3 and 4, once each.',
        'A number on the edge says how many towers you can see when you look along that line from there.',
        'A taller tower hides every shorter one behind it. Looking along 2, 4, 1, 3 you see two towers: the 2 and the 4.',
        'An edge without a number has no clue. Any count is fine there.',
    ],
    tips: [
        { title: 'Look for a 1.', text: 'If you can see only one tower, the tallest stands right at that edge.' },
        { title: 'Look for the full count.', text: 'If you can see 4 towers in a 4×4 grid, they must be 1, 2, 3, 4 in that order.' },
        { title: 'Push the tallest back.', text: 'With a clue of 3, the tallest tower can’t be in the first two cells from that edge, because two shorter ones must stand in front.' },
        { title: 'Use both ends.', text: 'Clues at the two ends of a line work together. In a 4×4 grid, 2 and 3 facing each other fix exactly where the 4 stands.' },
    ],
    faqs: [
        { question: 'Is there a new Skyscrapers puzzle every day?', answer: 'Yes, at midnight India time, in 4×4, 5×5 and 6×6. Everyone gets the same grids on the same day.' },
        { question: 'Do I ever have to guess?', answer: 'No. Every grid here can be finished one certain step at a time, and it has exactly one answer.' },
        { question: 'Why did an edge number turn red?', answer: 'That row or column is full, but a different number of towers can be seen from there. Under the board you will find the count you have now.' },
        { question: 'Which size should I start with?', answer: '4×4. It takes a few minutes and teaches every trick you need for 5×5 and 6×6.' },
    ],
};

const VALUES: Record<string, number[]> = { 4: [1, 2, 3, 4], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] };
const create = (level: string) => generateSkyscrapers(Number(level));

const PLACE: Record<Side, string> = { top: 'above column', bottom: 'below column', left: 'the left of row', right: 'the right of row' };

const isAcross = (side: Side) => side === 'top' || side === 'bottom';

export function Skyscrapers({ level }: { level: string }) {
    const game = useDailyGame({ info: SKYSCRAPERS, level, create, check: checkSkyscrapers, values: VALUES[level] });
    const { clues, size } = game.puzzle;
    const indices = Array.from({ length: size }, (_, i) => i);

    const renderClue = (side: Side, index: number) => {
        const clue = clues.find((other) => other.side === side && other.index === index);
        if (!clue) return <span />;
        return (
            <span
                aria-label={`From ${PLACE[side]} ${index + 1} you see ${clue.count}`}
                role="img"
                className={cn(
                    'flex items-center justify-center text-lg font-bold',
                    game.check.clues.has(clue.id) ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200',
                )}
            >
                {clue.count}
            </span>
        );
    };

    const renderEdge = (side: Side) => (
        <div className={isAcross(side) ? 'grid auto-cols-fr grid-flow-col' : 'grid auto-rows-fr'}>
            {indices.map((index) => <Fragment key={index}>{renderClue(side, index)}</Fragment>)}
        </div>
    );

    return (
        <GamePage
            game={game}
            title="Daily Skyscrapers Puzzle: 4×4, 5×5 and 6×6"
            description="A new Skyscrapers puzzle every midnight in three sizes. Place towers so the right number can be seen from each side. One answer each, no guessing."
            guide={GUIDE}
        >
            <div className="mx-auto grid max-w-[480px] grid-cols-[2rem_minmax(0,1fr)_2rem] grid-rows-[2rem_auto_2rem]">
                <span />
                {renderEdge('top')}
                <span />
                {renderEdge('left')}
                <Board size={size}>
                    {game.grid.flatMap((row, r) => row.map((_, c) => (
                        <GameCell key={`${r}-${c}`} game={game} r={r} c={c} textClassName="text-2xl sm:text-3xl" />
                    )))}
                </Board>
                {renderEdge('right')}
                <span />
                {renderEdge('bottom')}
                <span />
            </div>
        </GamePage>
    );
}
