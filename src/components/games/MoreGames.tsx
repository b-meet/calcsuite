import { ArrowRight, CircleCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GAMES, type GameInfo } from '../../games/catalog';
import { isSolvedToday } from '../../games/progress';

/** Links to the other daily puzzles, with a tick on the ones already done today. */
export function MoreGames({ current, title }: { current: GameInfo; title: string }) {
    return (
        <section>
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GAMES.filter((game) => game !== current).map((game) => {
                    const solved = game.levels.filter((level) => isSolvedToday(game, level.id)).length;
                    const Icon = game.icon;
                    return (
                        <li key={game.slug}>
                            <Link
                                to={game.path}
                                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
                            >
                                <Icon size={20} className="shrink-0 text-blue-500" />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">{game.name}</span>
                                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        {solved > 0 && <CircleCheck size={12} className="text-green-600 dark:text-green-400" />}
                                        {solved > 0 ? `${solved} of ${game.levels.length} solved today` : game.levels.map((level) => level.label).join(', ')}
                                    </span>
                                </span>
                                <ArrowRight size={16} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
