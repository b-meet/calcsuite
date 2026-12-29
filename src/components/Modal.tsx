import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStickyAds } from '../hooks/useStickyAds';
import { cn } from '../utils/cn';

interface ModalProps {
    /** Read out by screen readers. */
    label: string;
    onClose: () => void;
    className?: string;
    children: ReactNode;
}

/**
 * A window over the page. It is attached to the body, above the menu button, and it
 * scrolls when it is taller than the screen, so its buttons can always be reached.
 * Closes on Escape and on a click outside. The page behind gets no key presses.
 */
export function Modal({ label, onClose, className, children }: ModalProps) {
    const panel = useRef<HTMLDivElement>(null);
    const stickyAds = useStickyAds();

    useEffect(() => {
        const previous = document.activeElement;
        panel.current?.focus({ preventScroll: true });
        return () => {
            if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
        };
    }, []);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            event.stopPropagation();
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, [onClose]);

    return createPortal(
        <div
            style={{ paddingTop: stickyAds.top, paddingBottom: stickyAds.bottom }}
            className="fixed inset-0 z-[120] flex flex-col overflow-y-auto overscroll-contain bg-slate-900/60 backdrop-blur-sm dark:bg-slate-950/80"
        >
            <div
                className="flex shrink-0 grow items-center justify-center p-4"
                onClick={(event) => {
                    if (event.target === event.currentTarget) onClose();
                }}
            >
                <div
                    ref={panel}
                    role="dialog"
                    aria-modal="true"
                    aria-label={label}
                    tabIndex={-1}
                    className={cn('relative w-full overflow-hidden border border-slate-200 bg-white shadow-2xl focus:outline-none dark:border-slate-800 dark:bg-slate-900', className)}
                >
                    {children}
                </div>
            </div>
        </div>,
        document.body,
    );
}
