/** How long to wait for the new version to take over before reloading anyway. */
const TAKEOVER_TIMEOUT_MS = 3000;

/**
 * Switches to the version that is waiting, then reloads.
 *
 * vite-plugin-pwa's own updateServiceWorker() only reloads a page the old version
 * was already in control of. After a first visit or a hard refresh, or once another
 * tab has updated, its button did nothing. This one always ends in a reload.
 */
export async function applyUpdate(): Promise<void> {
    try {
        const registration = await navigator.serviceWorker.getRegistration();
        const waiting = registration?.waiting;
        if (waiting) {
            await new Promise<void>((resolve) => {
                waiting.addEventListener('statechange', () => {
                    if (waiting.state === 'activated' || waiting.state === 'redundant') resolve();
                });
                setTimeout(resolve, TAKEOVER_TIMEOUT_MS);
                waiting.postMessage({ type: 'SKIP_WAITING' });
            });
        }
    } finally {
        window.location.reload();
    }
}
