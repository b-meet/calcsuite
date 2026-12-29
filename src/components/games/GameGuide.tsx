import type { ReactNode } from 'react';
import { AdBanner } from '../AdBanner';
import { ArticleAds } from '../ArticleAds';
import StructuredData from '../StructuredData';

export interface GuideContent {
    rules: ReactNode[];
    tips: { title: string; text: string }[];
    faqs: { question: string; answer: string }[];
}

const HEADING = 'mb-3 text-xl font-bold text-slate-900 dark:text-white';

/** Rules, tips and questions. Sits well below the grid and number pad, so the ads here can't be tapped by accident. */
export function GameGuide({ name, content }: { name: string; content: GuideContent }) {
    return (
        <div className="mt-12 space-y-6 text-slate-600 dark:text-slate-300">
            <section id="how-to-play" className="scroll-mt-6">
                <h2 className={HEADING}>How to play {name}</h2>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                    {content.rules.map((rule, index) => <li key={index}>{rule}</li>)}
                </ol>
            </section>

            <ArticleAds />

            <section>
                <h2 className={HEADING}>Where to start when you’re stuck</h2>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                    {content.tips.map(({ title, text }) => <li key={title}><strong>{title}</strong> {text}</li>)}
                </ul>
            </section>

            <section>
                <h2 className={HEADING}>Common questions</h2>
                <dl className="space-y-4 text-sm leading-relaxed">
                    {content.faqs.map(({ question, answer }) => (
                        <div key={question}>
                            <dt className="font-semibold text-slate-900 dark:text-white">{question}</dt>
                            <dd>{answer}</dd>
                        </div>
                    ))}
                </dl>
                <StructuredData type="FAQPage" data={content.faqs} />
            </section>

            <AdBanner />
        </div>
    );
}
