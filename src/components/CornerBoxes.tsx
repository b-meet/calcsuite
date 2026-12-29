import { isPrerender } from '../utils/isPrerender';
import { PWAPrompt } from './PWAPrompt';
import { PWAUpdatePrompt } from './PWAUpdatePrompt';

/** The bottom corner of the screen, where the app's own boxes appear one at a time. */
export function CornerBoxes() {
    if (isPrerender) return null;

    return (
        <div className="fixed inset-x-4 bottom-4 z-[90] md:left-auto md:w-80">
            <PWAUpdatePrompt />
            <PWAPrompt />
        </div>
    );
}
