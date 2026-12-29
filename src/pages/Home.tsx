import { useParams, useSearchParams, useLocation } from 'react-router-dom';
import { calculatorRegistry } from '../calculators/registry';
import { CalculatorCard } from '../components/CalculatorCard';
import { SearchInput } from '../components/SearchInput';
import { categoryContent } from '../calculators/categoryContent';
import SEO from '../components/SEO';
import StructuredData from '../components/StructuredData';
import { ResourceLinkGrid } from '../components/ResourceLinkGrid';
import { AdBanner } from '../components/AdBanner';
import NotFound from './NotFound';


export function Home() {
    const { categoryId } = useParams();
    const location = useLocation();
    const isHighEngagement = location.pathname === '/category/financial/' || location.pathname === '/category/financial';
    const [searchParams, setSearchParams] = useSearchParams();
    const searchQuery = searchParams.get('q') || '';
    const validCategories = new Set<string>(calculatorRegistry.map((calculator) => calculator.category));

    if (categoryId && !validCategories.has(categoryId)) {
        return <NotFound />;
    }


    const filteredCalculators = calculatorRegistry
        .filter((calc) => {
            const matchesCategory = categoryId ? calc.category === categoryId : true;
            const matchesSearch = calc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                calc.description.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        })
        .sort((a, b) => {
            if (!searchQuery) {
                // Priority list
                const priority = ['india-gst', 'india-emi', 'sip', 'bmi'];

                // If both are popular
                if (a.popular && b.popular) {
                    const idxA = priority.indexOf(a.id);
                    const idxB = priority.indexOf(b.id);

                    // If one or both are in priority list
                    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                    if (idxA !== -1) return -1;
                    if (idxB !== -1) return 1;

                    return 0; // Default order for other popular items
                }

                // Standard popular vs non-popular sort
                const popA = a.popular ? 1 : 0;
                const popB = b.popular ? 1 : 0;
                return popB - popA;
            }

            const lowerQuery = searchQuery.toLowerCase();
            const nameA = a.name.toLowerCase();
            const nameB = b.name.toLowerCase();

            // 1. Exact Name match
            if (nameA === lowerQuery) return -1;
            if (nameB === lowerQuery) return 1;

            // 2. Name Starts with
            const aStarts = nameA.startsWith(lowerQuery);
            const bStarts = nameB.startsWith(lowerQuery);
            if (aStarts && !bStarts) return -1;
            if (!aStarts && bStarts) return 1;

            // 3. Name Contains
            const aName = nameA.includes(lowerQuery);
            const bName = nameB.includes(lowerQuery);
            if (aName && !bName) return -1;
            if (!aName && bName) return 1;

            // 4. Fallback to popularity
            const popA = a.popular ? 1 : 0;
            const popB = b.popular ? 1 : 0;
            return popB - popA;
        });

    const pageTitle = categoryId
        ? categoryContent[categoryId]?.title ?? `${categoryId.charAt(0).toUpperCase() + categoryId.slice(1)} Calculators`
        : 'Free Online Calculators';

    const pageDescription = categoryId
        ? categoryContent[categoryId]?.description ?? `Every ${categoryId} calculator on CalcSuite.`
        : 'CalcSuite offers a comprehensive collection of free online calculators for finance, health, math, and more.';

    const currentCategoryContent = categoryId ? categoryContent[categoryId] : null;

    return (
        <div className="space-y-5">
            <SEO
                title={pageTitle}
                description={pageDescription}
                canonicalPath={categoryId ? `/category/${categoryId}/` : '/'}
            />
            {/* Organization Schema for Home Page */}
            {!categoryId && (
                <>
                    <StructuredData
                        type="Organization"
                        data={{
                            name: "CalcSuite",
                            url: "https://calcsuite.in/",
                            logo: "https://calcsuite.in/logo.png",
                            sameAs: []
                        }}
                    />
                    <StructuredData
                        type="WebSite"
                        data={{
                            name: "CalcSuite",
                            url: "https://calcsuite.in/",
                            target: "https://calcsuite.in/?q={search_term_string}"
                        }}
                    />
                </>
            )}

            {/* Breadcrumb Schema for Category Pages */}
            {categoryId && (
                <StructuredData
                    type="BreadcrumbList"
                    data={[
                        { name: 'Home', item: 'https://calcsuite.in/' },
                        { name: categoryContent[categoryId]?.title ?? categoryId, item: `https://calcsuite.in/category/${categoryId}/` }
                    ]}
                />
            )}

            {/* FAQ Schema for Category Pages */}
            {currentCategoryContent?.faqs && (
                <StructuredData
                    type="FAQPage"
                    data={currentCategoryContent.faqs}
                />
            )}
            <div className="text-center space-y-6 max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                    {currentCategoryContent ? currentCategoryContent.title : pageTitle}
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-400">
                    {currentCategoryContent ? currentCategoryContent.description : pageDescription}
                </p>

                {currentCategoryContent && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/50 text-left">
                        <p className="text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">
                            {currentCategoryContent.longDescription}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-medium text-blue-700 dark:text-blue-300">
                            {currentCategoryContent.features.map((feature, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                    {feature}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
            {isHighEngagement && <AdBanner />}
            <section>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-6 md:gap-4">
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3 shrink-0">
                        {categoryId ? 'Available Calculators' : 'All Tools'}
                        <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full border border-blue-100 dark:border-blue-900/50 shadow-sm transition-transform hover:scale-105">
                            {filteredCalculators.length}
                        </span>
                    </h2>
                    <div className="relative w-full md:max-w-md z-50">
                        <SearchInput
                            placeholder="Search calculators..."
                            onSearch={(query) => setSearchParams(query ? { q: query } : {})}
                        />
                    </div>
                </div>

                {filteredCalculators.length > 0 ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(325px,1fr))] gap-4">
                        {filteredCalculators.map((calc, index) => (
                            <div key={calc.id} className="contents">
                                <CalculatorCard
                                    id={calc.id}
                                    name={calc.name}
                                    description={calc.description}
                                    icon={calc.icon}
                                    category={calc.category}
                                    popular={calc.popular}
                                />
                                {(index + 1) % (isHighEngagement ? 6 : 12) === 0 && (
                                    <div className="col-span-full">
                                        <AdBanner />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-800">
                        <p className="text-slate-500 dark:text-slate-400">No calculators found matching your criteria.</p>
                    </div>
                )}
            </section>

            {/* Visible FAQs for Category Pages - Moved to bottom */}
            {currentCategoryContent?.faqs && (
                <section className="mt-16 text-left max-w-3xl mx-auto">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">Frequently Asked Questions</h2>
                    <div className="space-y-4">
                        {currentCategoryContent.faqs.map((faq, index) => (
                            <div key={index} className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{faq.question}</h3>
                                <p className="text-slate-600 dark:text-slate-300">{faq.answer}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <AdBanner />

            {!categoryId && <ResourceLinkGrid />}
        </div>
    );
}
