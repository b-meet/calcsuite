import { Navigate, useLocation, useParams } from 'react-router-dom';
import { AdBanner } from '../components/AdBanner';
import { ArticleAds } from '../components/ArticleAds';
import { AuthorByline } from '../components/AuthorByline';
import { HousePromo } from '../components/HousePromo';
import { ShareBar } from '../components/ShareBar';
import { SmartInternalLinkFooter } from '../components/SmartInternalLinkFooter';
import SEO, { buildBreadcrumbJsonLd, toAbsoluteUrl } from '../components/SEO';
import { FormulaCalculator } from '../components/formula/FormulaCalculator';
import { ToolDetails } from '../components/formula/ToolDetails';
import { updatedOn } from '../config/contentDates';
import { SITE_NAME, SITE_URL } from '../config/site';
import { AUTHOR } from '../constants/author';
import { ShareableResultProvider } from '../context/ShareableResultProvider';
import { TOOLS } from '../tools';
import { TOOL_CATEGORIES, TOOL_REDIRECTS, toolPath } from '../tools/links';
import { decodeResultState, RESULT_PARAM } from '../utils/resultLink';
import NotFound from './NotFound';

export default function ToolsPage() {
    const { category = '', slug = '' } = useParams<{ category: string; slug: string }>();
    const { search } = useLocation();

    const group = category.toLowerCase();
    const id = slug.toLowerCase();

    const movedTo = TOOL_REDIRECTS[`${group}/${id}`];
    if (movedTo) return <Navigate to={`/calculator/${movedTo}/`} replace />;

    const def = TOOLS[group]?.[id];
    if (!def) return <NotFound />;

    const path = toolPath(group, id);
    const name = TOOL_CATEGORIES[group].tools[id];
    const shared = decodeResultState(new URLSearchParams(search).get(RESULT_PARAM));

    const appJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name,
        description: def.description,
        url: toAbsoluteUrl(path),
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any',
        inLanguage: 'en',
        isAccessibleForFree: true,
        dateModified: updatedOn(path),
        author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.profileUrl },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    };

    return (
        <div className="max-w-4xl mx-auto">
            <SEO
                title={def.title}
                description={def.description}
                canonicalPath={path}
                jsonLd={[appJsonLd, buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'All tools', path: '/directory/' }, { name, path }])]}
            />

            <header className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">{def.title}</h1>
                <p className="text-base leading-7 text-slate-600 dark:text-slate-300 mb-3">{def.intro}</p>
                <AuthorByline />
            </header>

            <ShareableResultProvider>
                {/* Keyed so moving between tools starts from that tool's own defaults. */}
                <FormulaCalculator key={path} def={def} scenarioData={shared ?? undefined} />
                <ShareBar calculatorName={name} canonicalPath={path} />
            </ShareableResultProvider>

            <ArticleAds />
            <ToolDetails def={def} />
            <HousePromo path={path} slot={1} className="mt-10" />
            <AdBanner />
            <SmartInternalLinkFooter category={group} currentSlug={id} />
        </div>
    );
}
