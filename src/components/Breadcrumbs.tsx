import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { GAMES } from '../games/catalog';
import { cn } from '../utils/cn';
import { calculatorRegistry, categories } from '../calculators/registry';
import { TOOL_CATEGORIES } from '../tools/links';
import { alternativesData } from '../content/alternatives/data';
import { blogPosts } from '../constants/blogPosts';

export default function Breadcrumbs({ items, className }: { items?: { label: string; href: string }[], className?: string }) {
    const location = useLocation();

    // Default logic if no items provided
    let breadcrumbItems = items;

    if (!breadcrumbItems) {
        const pathnames = location.pathname.split('/').filter((x) => x);
        const visiblePathnames = pathnames.filter(x => x !== 'calculator' && x !== 'category');

        // Check if we are on a calculator page
        const calculatorId = pathnames[0] === 'calculator' ? pathnames[1] : null;
        const calculator = calculatorId ? calculatorRegistry.find(c => c.id === calculatorId) : null;

        if (calculator) {
            // Custom trail for calculators: Home > Category > Calculator
            const category = categories.find(c => c.id === calculator.category);
            breadcrumbItems = [
                { label: category?.name || calculator.category, href: `/category/${calculator.category}/` },
                { label: calculator.name, href: location.pathname } // Current Page
            ];
            if (pathnames[2]) {
                const scenario = calculator.scenarios?.find((item) => item.id === pathnames[2]);
                breadcrumbItems[1].href = `/calculator/${calculator.id}/`;
                if (scenario) breadcrumbItems.push({ label: scenario.name, href: location.pathname });
            }
        } else if (pathnames[0] === 'salary' && pathnames[1]) {
            breadcrumbItems = [
                { label: 'In-hand salary', href: '/calculator/india-salary/' },
                { label: pathnames[1].replace(/-lpa-in-hand$/, ' LPA in hand'), href: location.pathname }
            ];
        } else if (pathnames[0] === 'alternatives' && pathnames[1]) {
            // There is no /alternatives/ index; the directory lists them all.
            breadcrumbItems = [
                { label: 'All tools', href: '/directory/' },
                { label: `${alternativesData[pathnames[1]]?.name ?? 'Another site'} compared`, href: location.pathname }
            ];
        } else if (pathnames[0] === 'tools' && pathnames.length === 3) {
            // /tools/<category>/ has no page of its own, so it isn't linked.
            breadcrumbItems = [
                { label: 'All tools', href: '/directory/' },
                { label: TOOL_CATEGORIES[pathnames[1]]?.tools[pathnames[2]] ?? 'Tool', href: location.pathname }
            ];
        } else {
            // Standard fallback
            breadcrumbItems = visiblePathnames.map((value) => {
                const to = '/' + pathnames.slice(0, pathnames.indexOf(value) + 1).join('/') + '/';
                let displayName = value.charAt(0).toUpperCase() + value.slice(1);
                if (value === 'brain-training') displayName = 'Brain Arena';
                displayName = GAMES.find((game) => game.path === to)?.name ?? displayName;
                displayName = blogPosts.find((post) => post.id === value)?.title ?? displayName;

                const category = categories.find(c => c.id === value);
                if (category) displayName = category.name;

                return { label: displayName, href: to };
            });
        }
    }

    if (!breadcrumbItems || breadcrumbItems.length === 0) return null;

    return (
        <nav aria-label="Breadcrumb" className={cn("flex items-center text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium overflow-x-auto whitespace-nowrap pb-1", className)}>
            <Link
                to="/"
                className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                title="Home"
            >
                <Home size={16} />
            </Link>

            {breadcrumbItems.map((item, index) => (
                <div key={item.href} className="flex items-center">
                    <ChevronRight size={16} className="mx-2 text-slate-400 dark:text-slate-600 flex-shrink-0" />
                    <Link
                        to={item.href}
                        className={cn(
                            "hover:text-blue-600 dark:hover:text-blue-400 transition-colors",
                            index === breadcrumbItems.length - 1 ? "text-slate-900 dark:text-white pointer-events-none" : ""
                        )}
                        aria-current={index === breadcrumbItems.length - 1 ? "page" : undefined}
                    >
                        {item.label}
                    </Link>
                </div>
            ))}
        </nav>
    );
}
