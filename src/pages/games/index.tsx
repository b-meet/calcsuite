import type { ComponentType } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BINARY, FUTOSHIKI, KENKEN, SKYSCRAPERS, SUDOKU, type GameInfo } from '../../games/catalog';
import NotFound from '../NotFound';
import { BinaryPuzzle } from './BinaryPuzzle';
import { Futoshiki } from './Futoshiki';
import { KenKen } from './KenKen';
import { Skyscrapers } from './Skyscrapers';
import { Sudoku } from './Sudoku';

const PAGES: { info: GameInfo; Game: ComponentType<{ level: string }> }[] = [
    { info: KENKEN, Game: KenKen },
    { info: SUDOKU, Game: Sudoku },
    { info: FUTOSHIKI, Game: Futoshiki },
    { info: SKYSCRAPERS, Game: Skyscrapers },
    { info: BINARY, Game: BinaryPuzzle },
];

/** /brain-training/<game>/?size=5 or ?level=easy */
export default function DailyGamePage() {
    const { gameId } = useParams();
    const [params] = useSearchParams();

    const page = PAGES.find(({ info }) => info.path === `/brain-training/${gameId}/`);
    if (!page) return <NotFound />;

    const { info, Game } = page;
    const asked = params.get(info.param);
    const level = info.levels.some(({ id }) => id === asked) ? asked! : info.defaultLevel;
    return <Game key={`${info.slug}-${level}`} level={level} />;
}
