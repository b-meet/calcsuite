import { CircleCheck, Lock, TrendingUp, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO, { buildBreadcrumbJsonLd, toAbsoluteUrl } from '../components/SEO';
import { AdBanner } from '../components/AdBanner';
import { ArticleAds } from '../components/ArticleAds';
import { GAMES, levelPath, type GameInfo } from '../games/catalog';
import { isSolvedToday } from '../games/progress';
import { getEffectiveStreak } from '../utils/streak';

function GameCard({ game }: { game: GameInfo }) {
    const Icon = game.icon;

    return (
        <article className="group relative flex flex-col p-6 sm:p-8 rounded-[32px] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 hover:border-blue-500/30 transition-all duration-500 overflow-hidden shadow-xl">
            <div className="absolute -right-16 -top-16 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-all" />

            <div className="relative flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-500 border border-blue-100 dark:border-blue-500/20">
                    <Icon size={28} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white italic uppercase tracking-tight">
                    <Link to={game.path} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{game.name}</Link>
                </h3>
            </div>

            <p className="relative text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">{game.summary}</p>

            <div className="relative mt-auto grid grid-cols-3 gap-2">
                {game.levels.map((level) => {
                    const isSolved = isSolvedToday(game, level.id);
                    return (
                        <Link
                            key={level.id}
                            to={levelPath(game, level.id)}
                            aria-label={`${game.name} ${level.label}${isSolved ? ', solved today' : ''}`}
                            className={isSolved
                                ? 'flex items-center justify-center gap-1 rounded-xl border border-green-200 bg-green-50 py-3 text-xs sm:text-sm md:text-xs xl:text-sm font-bold text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400'
                                : 'flex items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-500'}
                        >
                            {isSolved && <CircleCheck size={12} className="shrink-0" />}
                            {level.label}
                        </Link>
                    );
                })}
            </div>
        </article>
    );
}

export function BrainTrainingHub() {
    const streak = getEffectiveStreak();

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-600 dark:text-slate-200 py-8 px-4 sm:px-8">
            <SEO
                title="Brain Arena: Daily Sudoku, KenKen and Logic Puzzles"
                description="Five logic puzzles that change every midnight: Sudoku, KenKen, Futoshiki, Skyscrapers and Binary Puzzle. One answer each, with a timer and a daily streak."
                canonicalPath="/brain-training/"
                jsonLd={[
                    buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Brain Arena', path: '/brain-training/' }]),
                    {
                        '@context': 'https://schema.org',
                        '@type': 'ItemList',
                        name: 'Daily logic puzzles',
                        itemListElement: GAMES.map((game, index) => ({
                            '@type': 'ListItem',
                            position: index + 1,
                            name: game.name,
                            url: toAbsoluteUrl(game.path),
                        })),
                    },
                ]}
            />

            <div className="max-w-5xl mx-auto space-y-12">
                {/* Hero Header */}
                <header className="relative p-8 rounded-[32px] bg-white dark:bg-gradient-to-br dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl overflow-hidden group">
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] group-hover:bg-blue-600/20 transition-all duration-700" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px] group-hover:bg-purple-600/20 transition-all duration-700" />

                    <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/30">
                                    <Trophy className="text-blue-400" size={28} />
                                </div>
                                <div>
                                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white uppercase italic">
                                        Brain Arena
                                    </h1>
                                    <p className="text-blue-600 dark:text-blue-400/80 font-bold text-xs tracking-widest uppercase">Competitive Training</p>
                                </div>
                            </div>
                            <p className="text-slate-400 max-w-xl leading-relaxed text-sm">
                                Train your mind with high-intensity logic puzzles. Improve your speed, accuracy, and mental endurance every day.
                            </p>
                        </div>

                        {/* Streak Card */}
                        <div className="flex flex-col items-center justify-center px-8 py-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 backdrop-blur-md">
                            <div className="flex items-center gap-2 mb-1">
                                <Zap size={14} className="text-blue-500 dark:text-blue-400 fill-blue-500 dark:fill-blue-400 animate-pulse" />
                                <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-[0.15em]">Current Streak</span>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black text-slate-900 dark:text-white italic tracking-tighter">
                                    {streak}
                                </span>
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">{streak === 1 ? 'Day' : 'Days'}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <AdBanner />

                {/* Challenges Section */}
                <section className="space-y-8">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                        <h2 className="text-lg font-black uppercase italic tracking-wider text-slate-900 dark:text-white flex items-center gap-3">
                            <TrendingUp className="text-blue-600 dark:text-blue-500" size={18} />
                            Today’s puzzles
                        </h2>
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">no login</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {GAMES.map((game) => <GameCard key={game.slug} game={game} />)}

                        {/* Speed Math (Coming Soon) */}
                        <div className="relative flex flex-col p-8 rounded-[32px] bg-white/50 dark:bg-slate-950/50 border-2 border-slate-100 dark:border-slate-900 overflow-hidden group/soon grayscale">
                            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-100/50 dark:to-slate-900/10" />
                            <div className="relative justify-between items-start mb-6 flex">
                                <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                    <Zap size={32} className="text-slate-300 dark:text-slate-700" />
                                </div>
                                <div className="px-3 py-1 bg-slate-100 dark:bg-slate-900 rounded-full border border-slate-200 dark:border-slate-800 text-[9px] font-black text-slate-400 dark:text-slate-700 uppercase tracking-widest">
                                    <Lock size={10} className="inline mr-1" />
                                    Coming Soon
                                </div>
                            </div>
                            <div className="relative">
                                <h3 className="text-2xl font-black text-slate-400 dark:text-slate-700 mb-2 italic uppercase tracking-tight">Speed Math</h3>
                                <p className="text-sm text-slate-300 dark:text-slate-800 leading-relaxed mb-8 italic">Race against the clock in a mental sprint. Complete operations in under 60, 120 or 180 seconds.</p>
                            </div>
                            <div className="relative mt-auto pt-6 border-t border-slate-100 dark:border-slate-900/50 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-300 dark:text-slate-800 italic">
                                <span>Complexity: High</span>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="max-w-2xl mx-auto space-y-6 text-slate-600 dark:text-slate-300">
                    <section>
                        <h2 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">Which puzzle should you try first?</h2>
                        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                            <li><strong>Only a few minutes:</strong> 3×3 KenKen, 4×4 Skyscrapers or a 6×6 Binary Puzzle.</li>
                            <li><strong>You like mental arithmetic:</strong> KenKen. It is the only one here where you calculate.</li>
                            <li><strong>You like Sudoku and want something new:</strong> Futoshiki has the same “no repeats” idea, with signs in place of most numbers.</li>
                            <li><strong>You want pure logic:</strong> Binary Puzzle has just two symbols and three rules.</li>
                            <li><strong>You want a long one:</strong> hard Sudoku, 8×8 KenKen or a 10×10 Binary Puzzle.</li>
                        </ul>
                    </section>

                    <ArticleAds />

                    <section>
                        <h2 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">How the daily puzzles work</h2>
                        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                            <li>All of them change at midnight India time, and everyone gets the same grids.</li>
                            <li>Every puzzle has exactly one answer.</li>
                            <li>Solving any one of them keeps your streak going for the day.</li>
                            <li>Your grid, time and streak are saved in this browser, so you can close the page and carry on later the same day.</li>
                        </ul>
                    </section>

                    <AdBanner />
                </div>
            </div>
        </div>
    );
}
