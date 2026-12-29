import { Fragment } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { GameCell } from '../../components/games/GameCell';
import type { GuideContent } from '../../components/games/GameGuide';
import { GamePage } from '../../components/games/GamePage';
import { FUTOSHIKI } from '../../games/catalog';
import { checkFutoshiki, generateFutoshiki } from '../../games/futoshiki';
import { cellKey } from '../../games/types';
import { useDailyGame } from '../../games/useDailyGame';
import { cn } from '../../utils/cn';

const GUIDE: GuideContent = {
    rules: [
        'Fill the grid so every row and every column has each number once. A 5×5 grid uses 1 to 5.',
        'A sign between two cells compares them. It points at the smaller number and opens towards the larger one.',
        'Cells with no sign between them can go either way.',
        'If two numbers go against a sign, the sign and both cells turn red.',
    ],
    tips: [
        { title: 'Find where the ends can’t go.', text: 'A cell a sign points at can’t hold the highest number. A cell a sign opens towards can’t hold 1.' },
        { title: 'Follow the chains.', text: 'If three cells in a row keep rising in a 5×5 grid, the first is 3 at most and the last is 3 at least.' },
        { title: 'Place the highest and the lowest first.', text: 'They have the fewest possible cells, and each one you place rules out a row and a column.' },
        { title: 'Note what’s left.', text: 'With so few numbers to start from, Notes do most of the work on 6×6.' },
    ],
    faqs: [
        { question: 'What does Futoshiki mean?', answer: 'It is Japanese for “inequality”, after the signs between the cells. It is also called More or Less.' },
        { question: 'Is there a new Futoshiki every day?', answer: 'Yes, at midnight India time, in 4×4, 5×5 and 6×6. Everyone gets the same grids on the same day.' },
        { question: 'Do I ever have to guess?', answer: 'No. Every grid here can be finished one certain step at a time, and it has exactly one answer.' },
        { question: 'How is it different from Sudoku?', answer: 'There are no boxes, and some days no numbers at all to start with. The signs do the job the printed numbers do in Sudoku.' },
    ],
};

const VALUES: Record<string, number[]> = { 4: [1, 2, 3, 4], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] };
const create = (level: string) => generateFutoshiki(Number(level));

export function Futoshiki({ level }: { level: string }) {
    const game = useDailyGame({ info: FUTOSHIKI, level, create, check: checkFutoshiki, values: VALUES[level] });
    const { signs, size } = game.puzzle;

    /** The sign between a cell and its neighbour to the right or below. */
    const renderSign = (r: number, c: number, r2: number, c2: number) => {
        const sign = signs.find(({ id }) => id === `${cellKey(r, c)}/${cellKey(r2, c2)}`);
        if (!sign) return <span />;

        const firstIsSmaller = sign.small.r === r && sign.small.c === c;
        const Icon = r === r2 ? (firstIsSmaller ? ChevronLeft : ChevronRight) : (firstIsSmaller ? ChevronUp : ChevronDown);
        const first = `Row ${r + 1}, column ${c + 1}`;
        const second = `row ${r2 + 1}, column ${c2 + 1}`;

        return (
            <span
                role="img"
                aria-label={`${first} is ${firstIsSmaller ? 'less' : 'more'} than ${second}`}
                className={cn('flex items-center justify-center', game.check.clues.has(sign.id) ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200')}
            >
                <Icon strokeWidth={3} className="h-5 w-5 shrink-0" />
            </span>
        );
    };

    const indices = Array.from({ length: size }, (_, i) => i);
    // Cells with narrow tracks between them for the signs.
    const tracks = indices.map(() => 'minmax(0, 1fr)').join(' 1.35rem ');

    return (
        <GamePage
            game={game}
            title="Daily Futoshiki: 4×4, 5×5 and 6×6"
            description="A new Futoshiki every midnight in three sizes. Use the “less than” signs to fill the grid. One answer each, no guessing, with notes, a timer and a daily streak."
            guide={GUIDE}
        >
            <div className="mx-auto grid max-w-[460px]" style={{ gridTemplateColumns: tracks }}>
                {indices.map((r) => (
                    <Fragment key={r}>
                        {indices.map((c) => (
                            <Fragment key={c}>
                                <GameCell
                                    game={game}
                                    r={r}
                                    c={c}
                                    className="rounded-lg border-2 border-slate-300 dark:border-slate-600"
                                    textClassName="text-2xl sm:text-3xl"
                                />
                                {c < size - 1 && renderSign(r, c, r, c + 1)}
                            </Fragment>
                        ))}
                        {r < size - 1 && indices.map((c) => (
                            <Fragment key={c}>
                                <span className="flex h-[1.35rem] justify-center">{renderSign(r, c, r + 1, c)}</span>
                                {c < size - 1 && <span />}
                            </Fragment>
                        ))}
                    </Fragment>
                ))}
            </div>
        </GamePage>
    );
}
