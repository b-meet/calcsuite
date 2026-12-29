import type { HeroContent } from '../calculators/pageHeroContent';

export function QuickAnswer({ content }: { content: HeroContent }) {
    return (
        <section className="mb-8 max-w-2xl mx-auto">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-5 sm:p-6">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-3">Quick answer</h2>
                <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-300 mb-5">{content.answer}</p>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
                    <div className="mb-4">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white m-0">{content.exampleTitle}</h3>
                        {content.exampleNote && (
                            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">{content.exampleNote}</p>
                        )}
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {content.exampleRows.map((row) => (
                            <div key={`${row.label}-${row.value}`} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                                <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{row.label}</dt>
                                <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{row.value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </section>
    );
}
