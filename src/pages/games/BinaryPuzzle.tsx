import { GameCell } from '../../components/games/GameCell';
import type { GuideContent } from '../../components/games/GameGuide';
import { GamePage } from '../../components/games/GamePage';
import { checkBinary, generateBinary } from '../../games/binary';
import { BINARY } from '../../games/catalog';
import { useDailyGame } from '../../games/useDailyGame';

const GUIDE: GuideContent = {
    rules: [
        'Fill every cell with a 0 or a 1. Tap a cell to go from 0 to 1 to empty.',
        'Never put three of the same number side by side, across or down.',
        'Every row and every column has as many 0s as 1s.',
        'No two rows are the same, and no two columns are the same.',
    ],
    tips: [
        { title: 'Close off pairs.', text: 'Two 1s side by side need a 0 at both ends.' },
        { title: 'Fill the gap.', text: 'In 1, empty, 1 the middle has to be 0, or you would get three in a row.' },
        { title: 'Count.', text: 'Once a row of six has its three 1s, everything left in it is 0.' },
        { title: 'Compare lines at the end.', text: 'If a row with two gaps matches a finished row everywhere else, fill the gaps the other way round.' },
    ],
    faqs: [
        { question: 'Is this the same as Takuzu or Binairo?', answer: 'Yes. The puzzle goes by several names, and the rules are the same.' },
        { question: 'Is there a new binary puzzle every day?', answer: 'Yes, at midnight India time, in 6×6, 8×8 and 10×10. Everyone gets the same grids on the same day.' },
        { question: 'Do I need to know binary numbers?', answer: 'No. The 0s and 1s are only two symbols. There is no maths in it, just the three rules.' },
        { question: 'Do I ever have to guess?', answer: 'No. Every grid here can be finished one certain step at a time, and it has exactly one answer.' },
    ],
};

const VALUES = [0, 1];
const create = (level: string) => generateBinary(Number(level));

export function BinaryPuzzle({ level }: { level: string }) {
    const game = useDailyGame({ info: BINARY, level, create, check: checkBinary, values: VALUES });
    const { size } = game.puzzle;

    return (
        <GamePage
            game={game}
            title="Daily Binary Puzzle (Takuzu): 6×6, 8×8 and 10×10"
            description="A new binary puzzle, also called Takuzu, every midnight in three sizes. Fill the grid with 0s and 1s. One answer each, no guessing, with a timer and streak."
            guide={GUIDE}
            hasNotes={false}
        >
            <div
                className="mx-auto grid gap-1"
                style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, maxWidth: size > 6 ? 500 : 420 }}
            >
                {game.grid.flatMap((row, r) => row.map((_, c) => (
                    <GameCell
                        key={`${r}-${c}`}
                        game={game}
                        r={r}
                        c={c}
                        tapToChange
                        className="rounded-md border border-slate-300 dark:border-slate-600"
                        textClassName={size > 8 ? 'text-lg sm:text-2xl' : 'text-xl sm:text-2xl'}
                    />
                )))}
            </div>
        </GamePage>
    );
}
