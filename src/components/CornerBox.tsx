import { useEffect, useState, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';

/**
 * How much of the bottom of the screen a Google ad is stuck to. Google puts it above
 * everything else, so a box underneath can't be clicked and its buttons sit on the ad.
 */
function measureBottomAd(): number {
    let covered = 0;
    document.querySelectorAll('ins.adsbygoogle').forEach((ad) => {
        if (getComputedStyle(ad).position !== 'fixed') return;
        const { top, bottom, height } = ad.getBoundingClientRect();
        const isStrip = height > 0 && height < window.innerHeight / 2 && bottom >= window.innerHeight - 1;
        if (isStrip) covered = Math.max(covered, window.innerHeight - top);
    });
    return covered;
}

interface CornerBoxProps {
    icon: LucideIcon;
    title: string;
    text: ReactNode;
    onClose: () => void;
    action?: { label: string; icon: LucideIcon; onClick: () => void; isBusy?: boolean };
}

/** A small box in the bottom corner. Show it inside CornerBoxes, which keeps two from overlapping. */
export function CornerBox({ icon: Icon, title, text, onClose, action }: CornerBoxProps) {
    const [adHeight, setAdHeight] = useState(measureBottomAd);

    // Google can add or remove its ad at any time.
    useEffect(() => {
        const timer = setInterval(() => setAdHeight(measureBottomAd()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section
            data-corner-box
            aria-label={title}
            style={{ marginBottom: adHeight }}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-600 dark:bg-slate-800 dark:shadow-black/50"
        >
            <div className="flex items-start gap-3">
                <span className="shrink-0 rounded-xl bg-blue-100 p-2 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                    <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1" role="status">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
                    <p className="text-xs leading-snug text-slate-600 dark:text-slate-300">{text}</p>
                </div>
                {/* In the row, not floating over it, so nothing can lie on top of it. */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                    <X size={18} />
                </button>
            </div>

            {action && (
                <div className="mt-2 flex gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 flex-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                    >
                        Later
                    </button>
                    <button
                        type="button"
                        onClick={action.onClick}
                        disabled={action.isBusy}
                        className="flex h-10 flex-[1.5] items-center justify-center gap-2 rounded-lg bg-blue-600 text-xs font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
                    >
                        <action.icon size={14} className={action.isBusy ? 'animate-spin' : undefined} />
                        {action.label}
                    </button>
                </div>
            )}
        </section>
    );
}
