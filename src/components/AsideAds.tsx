import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAdSlot } from '../hooks/useAdSlot';
import { HousePromo } from './HousePromo';
import { sidebarPromos } from './HouseAdsData';

const DESKTOP = '(min-width: 1024px)';

/** Desktop sidebar. Not rendered on phones, where a hidden unit only produced failed ad requests. */
export function AsideAds() {
    const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP).matches);

    useEffect(() => {
        const query = window.matchMedia(DESKTOP);
        const update = () => setIsDesktop(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    return isDesktop ? <DesktopAside /> : null;
}

function DesktopAside() {
    const { pathname } = useLocation();
    const { ref, status } = useAdSlot();
    const promos = sidebarPromos(pathname);

    return (
        <aside className="w-[280px] shrink-0 sticky top-10 self-start space-y-4">
            {status !== 'unfilled' && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 text-center">Advertisement</p>
                    <ins
                        ref={ref}
                        className="adsbygoogle"
                        style={{ display: 'block', minHeight: '250px' }}
                        data-ad-format="autorelaxed"
                        data-ad-client="ca-pub-5586908237640960"
                        data-ad-slot="1357314939"
                    />
                </div>
            )}
            {(status === 'unfilled' ? promos : promos.slice(0, 1)).map((promo) => (
                <HousePromo key={promo.id} path={pathname} promo={promo} variant="card" />
            ))}
        </aside>
    );
}
