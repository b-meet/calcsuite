import { isPrerender } from '../utils/isPrerender';
import { PWAPrompt } from './PWAPrompt';
import { PWAUpdatePrompt } from './PWAUpdatePrompt';

/** Shows one corner box at a time. The next appears when the first is closed. */
export function CornerBoxes() {
    if (isPrerender) return null;

    return (
        <div className="fixed inset-x-4 bottom-4 z-[90] md:left-auto md:w-80 [&>*+*]:hidden">
            <PWAUpdatePrompt />
            <PWAPrompt />
        </div>
    );
}
