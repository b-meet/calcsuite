import { Link } from 'react-router-dom';
import { TOOL_CATEGORIES, toolPath } from '../tools/links';

/** Links to the other tools in the same group. */
export function SmartInternalLinkFooter({ category, currentSlug }: { category: string; currentSlug: string }) {
    const group = TOOL_CATEGORIES[category];
    const others = Object.entries(group?.tools ?? {}).filter(([slug]) => slug !== currentSlug);
    if (others.length === 0) return null;

    return (
        <nav aria-label="Related tools" className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">More for {group.label.toLowerCase()}</h2>
            <div className="flex flex-wrap gap-2">
                {others.map(([slug, name]) => (
                    <Link
                        key={slug}
                        to={toolPath(category, slug)}
                        className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        {name}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
