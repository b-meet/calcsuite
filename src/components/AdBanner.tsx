import { useAdSlot } from '../hooks/useAdSlot';

/** Responsive display unit. Takes no space when Google returns no ad. */
export function AdBanner() {
    const { ref, status } = useAdSlot();

    if (status === 'unfilled') return null;

    return (
        <div className="not-prose w-full my-8 overflow-hidden text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">Advertisement</p>
            <ins
                ref={ref}
                className="adsbygoogle"
                style={{ display: 'block', width: '100%', minHeight: '100px' }}
                data-ad-client="ca-pub-5586908237640960"
                data-ad-slot="2978514211"
                data-ad-format="auto"
                data-full-width-responsive="true"
            />
        </div>
    );
}
