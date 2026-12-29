import type { ExplainedFormula } from '../../tools/types';
import StructuredData from '../StructuredData';

/** Formula, things to know, questions and sources for a formula tool. */
export function ToolDetails({ def }: { def: ExplainedFormula }) {
    return (
        <div className="not-prose space-y-10 text-slate-600 dark:text-slate-300">
            <StructuredData type="FAQPage" data={def.faqs} />

            <section>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">How it is worked out</h2>
                <p className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm sm:text-base leading-7 text-slate-800 dark:text-slate-200">{def.formula}</p>
            </section>

            {def.notes.length > 0 && (
                <section>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">Before you rely on this</h2>
                    <ul className="list-disc pl-5 space-y-2 leading-7">
                        {def.notes.map((note) => <li key={note}>{note}</li>)}
                    </ul>
                </section>
            )}

            <section>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-4">Common questions</h2>
                <div className="space-y-5">
                    {def.faqs.map((faq) => (
                        <div key={faq.question}>
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{faq.question}</h3>
                            <p className="leading-7">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </section>

            {def.sources && (
                <p className="text-sm">
                    Sources:{' '}
                    {def.sources.map((source, index) => (
                        <span key={source.url}>
                            {index > 0 && ', '}
                            <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline underline-offset-2">{source.label}</a>
                        </span>
                    ))}
                </p>
            )}
        </div>
    );
}
