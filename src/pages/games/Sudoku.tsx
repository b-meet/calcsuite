import { Board } from '../../components/games/Board';
import { GameCell } from '../../components/games/GameCell';
import type { GuideContent } from '../../components/games/GameGuide';
import { GamePage } from '../../components/games/GamePage';
import { SUDOKU } from '../../games/catalog';
import { checkSudoku, generateSudoku, type SudokuLevel } from '../../games/sudoku';
import { useDailyGame } from '../../games/useDailyGame';

const GUIDE: GuideContent = {
    rules: [
        'Fill every empty cell with a number from 1 to 9.',
        'Each row, each column and each 3×3 box must hold every number once.',
        'The numbers printed at the start can’t be changed. Yours are blue.',
        'If a number repeats where it shouldn’t, it turns red straight away.',
    ],
    tips: [
        { title: 'Start where it’s fullest.', text: 'A row, column or box with only two or three gaps usually gives up its first number quickly.' },
        { title: 'Follow one number around.', text: 'Take a number that appears often and check each box without it. The rows and columns that already have it often leave a single place.' },
        { title: 'Switch on Notes.', text: 'When a cell can only be two or three numbers, note them. The answer tends to show up as you cross them off.' },
        { title: 'Look for matching pairs.', text: 'If two cells in a box can only be 4 and 7, no other cell in that box can be either. You will need this on Hard.' },
    ],
    faqs: [
        { question: 'Is there a new Sudoku every day?', answer: 'Yes, three of them: easy, medium and hard, at midnight India time. Everyone gets the same grids, so you can compare times.' },
        { question: 'What makes a puzzle easy or hard here?', answer: 'Easy starts with 40 numbers and Medium with 32. You can finish both by finding the only place for a number or the only number for a cell. Hard starts with about 26 and needs more than that, such as working with pairs.' },
        { question: 'Can a puzzle have two answers?', answer: 'No. Each one is solved by the program first, and only kept if it has exactly one answer.' },
        { question: 'How few numbers can a Sudoku start with?', answer: 'Seventeen. In 2012 a team of mathematicians checked by computer that no puzzle with 16 has a single answer.' },
    ],
};

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const create = (level: string) => generateSudoku(level as SudokuLevel);

export function Sudoku({ level }: { level: string }) {
    const game = useDailyGame({ info: SUDOKU, level, create, check: checkSudoku, values: VALUES });
    const { selected, grid } = game;
    const selectedValue = selected ? grid[selected.r][selected.c] : null;

    const isRelated = (r: number, c: number) => selected !== null && (
        selected.r === r || selected.c === c
        || (Math.floor(selected.r / 3) === Math.floor(r / 3) && Math.floor(selected.c / 3) === Math.floor(c / 3))
        || (selectedValue !== null && grid[r][c] === selectedValue)
    );

    return (
        <GamePage
            game={game}
            title="Daily Sudoku: Easy, Medium and Hard"
            description="Three new Sudoku puzzles every midnight: easy, medium and hard. Each has exactly one answer. Notes, instant marking of repeats, a timer and a daily streak."
            guide={GUIDE}
        >
            <Board size={9} className="max-w-[520px]" isWall={(r, c, side) => (side === 'right' ? c : r) % 3 === 2}>
                {grid.flatMap((row, r) => row.map((_, c) => (
                    <GameCell
                        key={`${r}-${c}`}
                        game={game}
                        r={r}
                        c={c}
                        isRelated={isRelated(r, c)}
                        textClassName="text-xl sm:text-2xl"
                    />
                )))}
            </Board>
        </GamePage>
    );
}
