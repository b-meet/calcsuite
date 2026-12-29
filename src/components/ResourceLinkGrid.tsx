import { Link } from 'react-router-dom';
import { TOOL_CATEGORIES, toolPath } from '../tools/links';
import { TrendingUp, Landmark, Briefcase, LineChart, Percent } from 'lucide-react';

const CATEGORY_ICONS: Record<string, typeof TrendingUp> = {
    investment: TrendingUp,
    taxation: Percent,
    banking_loans: Landmark,
    retirement_salary: Briefcase,
    misc: LineChart,
};

export const ResourceLinkGrid = () => (
    <section className="mt-20 pt-16 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Money tools for India</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mb-10">
            Each one uses this year’s rules, shows its formula, and links to where the rate comes from.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(TOOL_CATEGORIES).map(([category, { label, tools }]) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                    <div key={category}>
                        <h3 className="flex items-center gap-2.5 text-lg font-bold text-slate-900 dark:text-white mb-3">
                            <Icon size={20} className="text-blue-600 dark:text-blue-400" />
                            {label}
                        </h3>
                        <ul className="space-y-2">
                            {Object.entries(tools).map(([slug, name]) => (
                                <li key={slug}>
                                    <Link to={toolPath(category, slug)} className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                );
            })}
        </div>
    </section>
);
