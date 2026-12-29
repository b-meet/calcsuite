import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { AuthorByline } from '../components/AuthorByline';
import StructuredData from '../components/StructuredData';
import { blogPosts } from '../constants/blogPosts';
import { 
    Clock, 
    Calendar, 
    Share2, 
    ArrowLeft,
    ArrowRight,
    Zap
} from 'lucide-react';
import { SafeInvestingTrio2026 } from '../content/articles/SafeInvestingTrio2026';
import { IndiaTaxSavingGuide2026 } from '../content/articles/IndiaTaxSavingGuide2026';
import { GstComplianceSmallBusiness } from '../content/articles/GstComplianceSmallBusiness';
import { SipVsLumpsum2026Markets } from '../content/articles/SipVsLumpsum2026Markets';
import { AgeRequirementsIndia2026 } from '../content/articles/AgeRequirementsIndia2026';
import { NoticePeriodCalculationGuide } from '../content/articles/NoticePeriodCalculationGuide';
import { HomeLoanEmiHacks2026 } from '../content/articles/HomeLoanEmiHacks2026';
import { MaximizingTakeHomePay2026 } from '../content/articles/MaximizingTakeHomePay2026';
import { EighthPayCommission } from '../content/articles/EighthPayCommission';
import { LabourCodesInHand } from '../content/articles/LabourCodesInHand';
import { WillAiTakeMyJob } from '../content/articles/WillAiTakeMyJob';
import { FoTradersSebiData } from '../content/articles/FoTradersSebiData';
import { TaxBeforeMarch2027 } from '../content/articles/TaxBeforeMarch2027';
import { ArticleAds } from '../components/ArticleAds';
import { AdBanner } from '../components/AdBanner';
import { HousePromo } from '../components/HousePromo';
import { AUTHOR } from '../constants/author';
import { SITE_URL } from '../config/site';
import NotFound from './NotFound';

/** schema.org wants ISO dates; the post list stores "August 22, 2026". */
const isoDate = (date: string) => new Date(`${date} 12:00 UTC`).toISOString().slice(0, 10);

export function ArticleLayout() {
    const { articleId } = useParams();
    const [isShared, setIsShared] = useState(false);
    const post = blogPosts.find(p => p.id === articleId);

    const handleShare = async () => {
        if (!post) return;
        
        const shareData = {
            title: post.title,
            text: post.excerpt,
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                setIsShared(true);
                setTimeout(() => setIsShared(false), 2000);
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    if (!post) {
        return <NotFound />;
    }

    // Dynamic Article Content based on ID
    const renderArticleContent = () => {
        switch (post.id) {
            case 'ppf-vs-fd-vs-rd-safe-investing-2026':
                return <SafeInvestingTrio2026 />;
            case 'india-tax-saving-guide-2026':
                return <IndiaTaxSavingGuide2026 />;
            case 'gst-compliance-small-business':
                return <GstComplianceSmallBusiness />;
            case 'sip-vs-lumpsum-2026-markets':
                return <SipVsLumpsum2026Markets />;
            case 'age-requirements-india-2026':
                return <AgeRequirementsIndia2026 />;
            case 'notice-period-calculation-guide':
                return <NoticePeriodCalculationGuide />;
            case 'home-loan-emi-hacks-2026':
                return <HomeLoanEmiHacks2026 />;
            case 'maximizing-take-home-pay-2026':
                return <MaximizingTakeHomePay2026 />;
            case '8th-pay-commission-what-is-known':
                return <EighthPayCommission />;
            case 'labour-codes-pf-limit-in-hand-salary':
                return <LabourCodesInHand />;
            case 'will-ai-take-my-job':
                return <WillAiTakeMyJob />;
            case 'why-fo-traders-lose-money-sebi-data':
                return <FoTradersSebiData />;
            case 'tax-saving-before-31-march-2027':
                return <TaxBeforeMarch2027 />;
            default:
                return null;
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <SEO 
                title={`${post.title} | CalcSuite`}
                description={post.excerpt}
                canonicalPath={`/resources/${post.id}/`}
            />

            <StructuredData 
                type="Article"
                data={{
                    headline: post.title,
                    description: post.excerpt,
                    image: `${SITE_URL}/pwa-512x512.png`,
                    author: AUTHOR.name,
                    datePublished: isoDate(post.date),
                    dateModified: isoDate(post.updated ?? post.date),
                    url: `https://calcsuite.in/resources/${post.id}/`
                }}
            />

            <StructuredData 
                type="BreadcrumbList"
                data={[
                    { name: 'Home', item: 'https://calcsuite.in/' },
                    { name: 'Resources', item: 'https://calcsuite.in/resources/' },
                    { name: post.title, item: `https://calcsuite.in/resources/${post.id}/` }
                ]}
            />

            {(post as any).faqs && (
                <StructuredData 
                    type="FAQPage"
                    data={(post as any).faqs}
                />
            )}
            
            <Link 
                to="/resources/" 
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 mb-8 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Resources
            </Link>

            <article className="min-w-0">
                <header className="space-y-6 mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-semibold">
                        {post.category}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
                        {post.title}
                    </h1>
                    
                    <AuthorByline />

                    <div className="flex flex-wrap items-center gap-6 text-slate-500 dark:text-slate-400 text-sm border-b border-slate-100 dark:border-slate-800 pb-8">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {post.date}{post.updated && ` (updated ${post.updated})`}
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            {post.readTime}
                        </div>
                        <button 
                            onClick={handleShare}
                            className={`ml-auto inline-flex items-center gap-2 font-semibold px-3 py-1 rounded-lg transition-all duration-300 ${
                                isShared 
                                ? 'bg-emerald-500 text-white shadow-lg' 
                                : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                            }`}
                        >
                            <Share2 className="w-4 h-4" /> 
                            {isShared ? 'Link Copied!' : 'Share'}
                        </button>
                    </div>
                </header>

                <div className="prose prose-slate dark:prose-invert prose-lg max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-3xl scroll-smooth">
                    <p className="lead text-xl text-slate-600 dark:text-slate-400 mb-8">
                        {post.excerpt}
                    </p>
                    
                    {(post as any).toc && (post as any).toc.length > 0 && (
                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 mb-10 not-prose">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Table of Contents</h3>
                            <ul className="space-y-3 list-none p-0 m-0">
                                {(post as any).toc.map((item: any) => (
                                    <li key={item.id} className="flex items-center gap-2">
                                        <ArrowRight className="w-3 h-3 text-blue-500" />
                                        <a href={`#${item.id}`} className="text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline font-medium text-sm transition-colors">
                                            {item.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <ArticleAds />
                    
                    {renderArticleContent()}
                </div>
            </article>

            <HousePromo path={`/resources/${post.id}/`} slot={2} />
            <AdBanner />

            {/* Not sticky on purpose: a floating bar would cover ads and text while reading. */}
            <div className="mt-12 p-3 md:p-4 bg-slate-900/90 dark:bg-blue-600/90 backdrop-blur-xl rounded-2xl md:rounded-full text-white shadow-2xl border border-white/10 group overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 px-2">
                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex p-2 bg-white/10 rounded-xl">
                            <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                        </div>
                        <div className="text-center md:text-left">
                            <h3 className="text-sm md:text-base font-bold">Ready to calculate?</h3>
                            <p className="text-blue-200 text-[10px] hidden lg:block">Put your own numbers in.</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2">
                        {[
                            { name: "GST Tool", path: "/calculator/india-gst/", q: "Check GST?" },
                            { name: "Tax Comparison", path: "/calculator/india-tax/", q: "Old vs New?" },
                            { name: "Salary Calc", path: "/calculator/india-salary/", q: "Take-home?" }
                        ].map((tool, i) => (
                            <Link 
                                key={i}
                                to={tool.path} 
                                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white text-white hover:text-blue-700 rounded-full transition-all duration-300 border border-white/10 hover:border-white text-xs font-bold"
                            >
                                <span>{tool.name}</span>
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        ))}
                    </div>
                </div>
                {/* Subtle Glow */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/5 rounded-full blur-[40px] group-hover:bg-white/10 transition-colors duration-500"></div>
            </div>
        </div>
    );
}
