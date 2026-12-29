import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { CornerBox } from './CornerBox';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PWAPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // 1. Check if already running in standalone mode (installed)
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
            ('standalone' in navigator && navigator.standalone === true); // For iOS

        if (isStandalone) {
            localStorage.setItem('pwa-installed', 'true');
            return;
        }

        // We removed the early return for localStorage 'pwa-installed' 
        // to allow browser events to trigger if the user has uninstalled it.

        const handleBeforeInstallPrompt = (e: Event) => {
            // If beforeinstallprompt fires, it means the app is NOT installed
            // or is available for installation, so we should clear the flag.
            localStorage.removeItem('pwa-installed');

            // Prevent the mini-infobar from appearing on mobile
            e.preventDefault();
            // Stash the event so it can be triggered later.
            setDeferredPrompt(e as BeforeInstallPromptEvent);

            // Check if user has already dismissed it recently
            const lastDismissed = localStorage.getItem('pwa-prompt-dismissed');
            if (lastDismissed) {
                const timeSinceDismiss = Date.now() - parseInt(lastDismissed, 10);
                // If dismissed less than 3 days ago, don't show
                if (timeSinceDismiss < 3 * 24 * 60 * 60 * 1000) {
                    return;
                }
            }

            setIsVisible(true);
        };

        const handleAppInstalled = () => {
            localStorage.setItem('pwa-installed', 'true');
            setIsVisible(false);
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        // The event works only once. Close the box now, whatever happens next.
        setIsVisible(false);
        setDeferredPrompt(null);

        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            localStorage.setItem('pwa-installed', 'true');
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        // Remember dismissal for 3 days
        localStorage.setItem('pwa-prompt-dismissed', Date.now().toString());
    };

    if (!isVisible) return null;

    return (
        <CornerBox
            icon={Download}
            title="Install the app"
            text="Add CalcSuite to your home screen and use it offline."
            onClose={handleDismiss}
            action={{ label: 'Install now', icon: Download, onClick: handleInstallClick }}
        />
    );
}
