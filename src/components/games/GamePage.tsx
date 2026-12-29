import { useState, type ReactNode } from 'react';
import { ArrowLeft, CircleCheck, Clock, Eraser, HelpCircle, Pencil, Share2, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { levelPath } from '../../games/catalog';
import { isSolvedToday } from '../../games/progress';
import type { DailyGame } from '../../games/useDailyGame';
import { cn } from '../../utils/cn';
import { getEffectiveStreak } from '../../utils/streak';
import SEO, { buildBreadcrumbJsonLd, toAbsoluteUrl } from '../SEO';
import { GameGuide, type GuideContent } from './GameGuide';
import { GameShareModal } from './GameShareModal';
import { MoreGames } from './MoreGames';

interface GamePageProps {
    game: DailyGame;
    title: string;
    description: string;
    guide: GuideContent;
    /** The board itself. */
    children: ReactNode;
    /** Opens the game's own help window. Without it, the help button goes to the guide on the page. */
    onHelp?: () => void;
    /** Off for puzzles where pencil marks make no sense. */
    hasNotes?: boolean;
}

const PAD_COLUMNS: Record<number, string> = {
    2: 'grid-cols-3 max-w-xs',
    3: 'grid-cols-4 max-w-xs',
    4: 'grid-cols-5 max-w-sm',
    5: 'grid-cols-6 max-w-md',
    6: 'grid-cols-7 max-w-md',
    8: 'grid-cols-5 sm:grid-cols-9',
    9: 'grid-cols-5 sm:grid-cols-10',
};

const PAD_BUTTON = 'flex h-12 items-center justify-center rounded-xl border-2 text-lg font-bold select-none transition-all duration-150 disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-300 dark:disabled:border-slate-800 dark:disabled:bg-slate-800/50 dark:disabled:text-slate-600 border-slate-200 bg-white text-slate-900 shadow-sm active:scale-90 enabled:hover:border-blue-400 enabled:hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white';

const ICON_BUTTON = 'rounded-xl border border-transparent p-2 text-slate-500 transition-colors hover:border-slate-200 hover:bg-white hover:text-blue-500 dark:hover:border-slate-800 dark:hover:bg-slate-900';

const formatTime = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Everything around the board: clock, levels, number pad, result, links and guide. */
export function GamePage({ game, title, description, guide, children, onHelp, hasNotes = true }: GamePageProps) {
    const [isSharing, setIsSharing] = useState(false);
    const { info, level, values, elapsed, selected, isSolved, isRunning, isNoting, problem, enter } = game;
    const levelLabel = info.levels.find((option) => option.id === level)?.label;
    const streak = getEffectiveStreak();

    return (
        <div className="min-h-screen bg-slate-50 pb-6 dark:bg-slate-950/50 sm:px-4 sm:pt-6">
            <SEO
                title={title}
                description={description}
                canonicalPath={info.path}
                jsonLd={[
                    {
                        '@context': 'https://schema.org',
                        '@type': 'WebApplication',
                        name: `Daily ${info.name}`,
                        description,
                        url: toAbsoluteUrl(info.path),
                        applicationCategory: 'GameApplication',
                        operatingSystem: 'Any',
                    },
                    buildBreadcrumbJsonLd([
                        { name: 'Home', path: '/' },
                        { name: 'Brain Arena', path: '/brain-training/' },
                        { name: info.name, path: info.path },
                    ]),
                ]}
            />

            <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                <header className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                        <Link to="/brain-training/" aria-label="Back to Brain Arena" className={ICON_BUTTON}>
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                            <info.icon className="shrink-0 text-blue-500" size={22} />
                            Daily {info.name}
                        </h1>
                    </div>

                    <div className="flex items-center gap-1">
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <Clock size={14} className={cn('text-blue-500', isRunning && 'animate-pulse')} />
                            <span data-testid="clock" className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">{formatTime(elapsed)}</span>
                        </div>
                        {onHelp ? (
                            <button type="button" onClick={onHelp} aria-label="How to play" className={ICON_BUTTON}><HelpCircle size={18} /></button>
                        ) : (
                            <a href="#how-to-play" aria-label="How to play" className={ICON_BUTTON}><HelpCircle size={18} /></a>
                        )}
                    </div>
                </header>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500 dark:text-slate-400">{info.rule}</p>
                    <nav aria-label="Level" className="flex shrink-0 self-start rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900 sm:self-auto">
                        {info.levels.map((option) => (
                            <Link
                                key={option.id}
                                to={levelPath(info, option.id)}
                                replace
                                aria-current={option.id === level ? 'page' : undefined}
                                className={cn(
                                    'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors',
                                    option.id === level ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                                )}
                            >
                                {(option.id === level ? isSolved : isSolvedToday(info, option.id)) && <CircleCheck size={12} aria-label="Solved" />}
                                {option.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    {children}

                    {isSolved && (
                        <div data-testid="solved" className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/95 p-4 text-center duration-500 animate-in fade-in dark:bg-slate-950/95">
                            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 shadow-lg shadow-green-500/20 dark:bg-green-900/40">
                                <Trophy size={28} className="text-green-600 dark:text-green-400" />
                            </div>
                            <h2 className="mb-1 text-2xl font-extrabold uppercase italic tracking-tight text-slate-900 dark:text-white">Genius!</h2>
                            <p className="mb-5 text-sm font-medium text-slate-600 dark:text-slate-400">
                                You solved the {levelLabel} {info.name} in <span className="font-bold text-blue-600 dark:text-blue-400">{formatTime(elapsed)}</span>
                            </p>
                            <button
                                type="button"
                                onClick={() => setIsSharing(true)}
                                className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-95"
                            >
                                <Share2 size={16} />
                                Share your time
                            </button>
                            <p className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
                                <Zap size={14} className="fill-blue-500 text-blue-500" />
                                Streak: {streak} {streak === 1 ? 'day' : 'days'}
                            </p>
                        </div>
                    )}
                </div>

                {!isSolved && (
                    <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-4">
                        <div className={cn('mx-auto grid gap-2', PAD_COLUMNS[values.length])}>
                            {values.map((number) => (
                                <button key={number} type="button" disabled={!selected} onClick={() => enter(number)} aria-label={`Enter ${number}`} className={PAD_BUTTON}>
                                    {number}
                                </button>
                            ))}
                            <button type="button" disabled={!selected} onClick={() => enter(null)} aria-label="Clear cell" className={PAD_BUTTON}>
                                <Eraser size={20} />
                            </button>
                        </div>

                        {hasNotes && (
                            <button
                                type="button"
                                aria-pressed={isNoting}
                                onClick={game.toggleNoting}
                                className={cn(
                                    'mx-auto mt-3 flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-colors',
                                    isNoting
                                        ? 'border-blue-600 bg-blue-600 text-white'
                                        : 'border-slate-200 text-slate-600 hover:border-blue-400 dark:border-slate-700 dark:text-slate-300',
                                )}
                            >
                                <Pencil size={14} />
                                Notes {isNoting ? 'on' : 'off'}
                            </button>
                        )}

                        <p role="status" className={cn('text-center text-sm font-semibold text-red-600 dark:text-red-400', problem && 'mt-3')}>
                            {problem && `Not solved yet. ${problem}`}
                        </p>
                        {!selected && !problem && (
                            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">Tap a cell, then a number.</p>
                        )}
                    </div>
                )}

                <p className="text-center text-xs text-slate-500 dark:text-slate-400">New puzzles every midnight, India time.</p>

                <MoreGames current={info} title={isSolved ? 'Keep the streak going' : 'More daily puzzles'} />

                <GameGuide name={info.name} content={guide} />
            </div>

            {isSharing && (
                <GameShareModal
                    onClose={() => setIsSharing(false)}
                    info={info}
                    level={level}
                    elapsed={formatTime(elapsed)}
                    streak={streak}
                    date={new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}
                />
            )}
        </div>
    );
}
