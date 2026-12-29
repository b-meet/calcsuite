import { useEffect, useRef, useState } from 'react';
import { isPrerender } from '../utils/isPrerender';

declare global {
    interface Window {
        adsbygoogle: unknown[];
    }
}

export type AdSlotStatus = 'loading' | 'filled' | 'unfilled';

/** How long to wait when Google gives no answer at all (script blocked or never loaded). */
const NO_ANSWER_TIMEOUT_MS = 15000;

/**
 * Requests one AdSense unit and reports what happened to it.
 *
 * AdSense writes `data-ad-status="filled" | "unfilled"` on the <ins> when it has
 * decided. That attribute is the only reliable signal: the previous version
 * looked at the element after 2.5 seconds and swapped in a house banner if it
 * was still empty, which threw away real ads on slow mobile connections.
 */
export function useAdSlot(enabled = true) {
    const ref = useRef<HTMLModElement>(null);
    const requested = useRef(false);
    const [status, setStatus] = useState<AdSlotStatus>('loading');

    useEffect(() => {
        const element = ref.current;
        if (!enabled || !element) return;

        // The build-time prerender must not save a half-loaded slot into the HTML.
        if (isPrerender) return;

        const read = () => {
            const value = element.getAttribute('data-ad-status');
            if (value === 'filled' || value === 'unfilled') setStatus(value);
        };

        const observer = new MutationObserver(read);
        observer.observe(element, { attributes: true, attributeFilter: ['data-ad-status'] });

        if (!requested.current) {
            requested.current = true;
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (error) {
                console.warn('AdSense request failed:', error);
                // The observer above picks this up, as it does Google's own answer.
                element.setAttribute('data-ad-status', 'unfilled');
            }
        }

        const timer = window.setTimeout(() => {
            // Google sets data-adsbygoogle-status once it has picked the slot up.
            // If even that is missing, the script never ran.
            if (!element.getAttribute('data-adsbygoogle-status')) setStatus('unfilled');
        }, NO_ANSWER_TIMEOUT_MS);

        return () => {
            observer.disconnect();
            window.clearTimeout(timer);
        };
    }, [enabled]);

    return { ref, status };
}
