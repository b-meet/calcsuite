import { useEffect, useState } from 'react';

interface StickyAds {
    top: number;
    bottom: number;
}

/** Height of the strips at the top and bottom of the screen that a sticky Google ad covers. */
function measureStickyAds(): StickyAds {
    const covered = { top: 0, bottom: 0 };
    document.querySelectorAll('ins.adsbygoogle').forEach((ad) => {
        if (getComputedStyle(ad).position !== 'fixed') return;
        const { top, bottom, height } = ad.getBoundingClientRect();
        // Full-screen ads are skipped: they have their own close button.
        if (height === 0 || height > window.innerHeight / 2) return;
        if (bottom >= window.innerHeight - 1) covered.bottom = Math.max(covered.bottom, window.innerHeight - top);
        else if (top <= 1) covered.top = Math.max(covered.top, bottom);
    });
    return covered;
}

/**
 * Google puts sticky ads above everything else, so a button underneath one can't be
 * clicked, and AdSense does not allow our buttons to touch an ad. Pop-ups use this to
 * keep clear. Checked every second because the ad can come and go at any time.
 */
export function useStickyAds(): StickyAds {
    const [covered, setCovered] = useState(measureStickyAds);

    useEffect(() => {
        const timer = setInterval(() => {
            const next = measureStickyAds();
            setCovered((old) => (old.top === next.top && old.bottom === next.bottom ? old : next));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return covered;
}
