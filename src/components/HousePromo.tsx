import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';
import { pickHousePromo, type HousePromoDef } from './HouseAdsData';

interface HousePromoProps {
    /** Page topic, used to pick a promo that fits what the visitor is doing. */
    path: string;
    promo?: HousePromoDef;
    /** Different number for each place on the same page, so the same promo never shows twice. */
    slot?: number;
    /** `banner` and `compact` run across the page; `card` is stacked, for the narrow sidebar. */
    variant?: 'banner' | 'compact' | 'card';
    className?: string;
}

/**
 * A promo for something we make ourselves. Always labelled, so it can't be
 * mistaken for a Google ad or for a recommendation we were paid for.
 */
export function HousePromo({ path, promo, slot = 0, variant = 'banner', className }: HousePromoProps) {
    const item = useMemo(() => promo ?? pickHousePromo(path, slot), [promo, path, slot]);
    const isExternal = item.link.startsWith('http');
    const Icon = item.icon;
    const compact = variant === 'compact';
    const source = isExternal ? 'Promoted · our own project' : 'From CalcSuite';

    const icon = (
        <span className={cn('shrink-0 flex items-center justify-center rounded-lg overflow-hidden text-white', !item.logo && ['bg-gradient-to-br', item.color], variant === 'banner' ? 'w-11 h-11' : 'w-9 h-9')}>
            {item.logo ? <img src={item.logo} alt="" width={44} height={44} loading="lazy" className="w-full h-full object-cover" /> : <Icon size={variant === 'banner' ? 22 : 18} />}
        </span>
    );

    const body = variant === 'card' ? (
        <>
            <span className="flex items-center gap-2.5">
                {icon}
                <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold leading-tight text-slate-900 dark:text-white">{item.brand}</span>
                    <span className="block text-[11px] leading-tight mt-0.5 text-slate-500 dark:text-slate-400">{source}</span>
                </span>
            </span>
            <span className="block mt-3 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">{item.title}</span>
            <span className="block mt-1 text-[13px] leading-snug text-slate-600 dark:text-slate-300">{item.subtitle}</span>
            <span className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-3 py-2 text-[13px] font-semibold text-white dark:text-slate-900">
                {item.ctaText}
                <ArrowRight size={14} />
            </span>
        </>
    ) : (
        <>
            {icon}
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                    {isExternal ? `${source} · ${item.brand}` : source}
                </span>
                <span className="block mt-0.5 font-bold text-sm sm:text-base leading-snug text-slate-900 dark:text-white">{item.title}</span>
                {!compact && <span className="block mt-0.5 text-xs sm:text-sm leading-snug text-slate-600 dark:text-slate-300">{item.subtitle}</span>}
            </span>
            <span className="shrink-0 inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-slate-900 dark:bg-white px-3 py-2 text-xs font-bold text-white dark:text-slate-900">
                <span className="hidden sm:inline">{item.ctaText}</span>
                <ArrowRight size={14} />
            </span>
        </>
    );

    const classes = cn(
        'not-prose rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 no-underline transition-colors hover:border-blue-400',
        variant === 'card' ? 'block p-4' : 'flex items-center gap-3',
        compact && 'p-2.5',
        variant === 'banner' && 'my-6 p-4',
        className
    );

    return isExternal ? (
        <a href={item.link} target="_blank" rel="sponsored noopener" className={classes} data-house-promo={item.id}>{body}</a>
    ) : (
        <Link to={item.link} className={classes} data-house-promo={item.id}>{body}</Link>
    );
}
