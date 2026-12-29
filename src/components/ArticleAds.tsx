import { useLocation } from 'react-router-dom';
import { useAdSlot } from '../hooks/useAdSlot';
import { HousePromo } from './HousePromo';

/**
 * In-article (fluid) unit, for use between blocks of content. Shows one of our own
 * promos when Google returns no ad: give each unit on a page its own `slot` so they differ.
 */
export function ArticleAds({ slot = 0 }: { slot?: number }) {
    const { pathname } = useLocation();
    const { ref, status } = useAdSlot();

    if (status === 'unfilled') return <HousePromo path={pathname} slot={slot} />;

    return (
        <div className="not-prose my-8 w-full overflow-hidden text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">Advertisement</p>
            <ins
                ref={ref}
                className="adsbygoogle"
                style={{ display: 'block', textAlign: 'center', minHeight: '120px' }}
                data-ad-layout="in-article"
                data-ad-format="fluid"
                data-ad-client="ca-pub-5586908237640960"
                data-ad-slot="6574816745"
            />
        </div>
    );
}
