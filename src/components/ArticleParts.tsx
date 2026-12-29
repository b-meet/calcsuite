import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** The answer first, for people who only read the top of the page. */
export function KeyPoints({ items }: { items: ReactNode[] }) {
    return (
        <div className="not-prose my-8 rounded-2xl border border-blue-100 bg-blue-50 p-6 dark:border-blue-900/40 dark:bg-blue-900/20">
            <p className="mb-3 font-bold text-slate-900 dark:text-white">In short</p>
            <ul className="m-0 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {items.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        </div>
    );
}

export function ToolLink({ to, title, children }: { to: string; title: string; children: ReactNode }) {
    return (
        <Link to={to} className="not-prose my-8 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 no-underline transition-colors hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-blue-500">
            <span>
                <span className="block font-bold text-slate-900 dark:text-white">{title}</span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{children}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
        </Link>
    );
}

/** Shown before any article that recommends something we make. */
export function Disclosure({ children }: { children: ReactNode }) {
    return (
        <p className="not-prose my-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-200">
            <strong>Disclosure:</strong> {children}
        </p>
    );
}

export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
    return (
        <div className="not-prose my-8 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-sm">
                <caption className="bg-slate-50 px-4 py-3 text-left font-semibold text-slate-900 dark:bg-slate-800 dark:text-white">{caption}</caption>
                <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                    <tr>{head.map((cell) => <th key={cell} scope="col" className="px-4 py-3 font-semibold">{cell}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                    {rows.map((row, index) => (
                        <tr key={index}>{row.map((cell, column) => <td key={column} className="px-4 py-3">{cell}</td>)}</tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function Sources({ items }: { items: { label: string; url: string }[] }) {
    return (
        <>
            <h2 id="sources">Sources</h2>
            <ul>
                {items.map((item) => (
                    <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.label}</a></li>
                ))}
            </ul>
        </>
    );
}
