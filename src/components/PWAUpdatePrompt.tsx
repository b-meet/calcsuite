import { useEffect, useState } from 'react';
import { CircleCheck, RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { applyUpdate } from '../utils/applyUpdate';
import { CornerBox } from './CornerBox';

const OFFLINE_NOTE_MS = 6000;

export function PWAUpdatePrompt() {
    const [isUpdating, setIsUpdating] = useState(false);
    const {
        offlineReady: [offlineReady, setOfflineReady],
        needRefresh: [needRefresh, setNeedRefresh],
    } = useRegisterSW({
        onRegisterError(error: unknown) {
            console.error('SW registration error', error);
        },
    });

    // Only a note, so it goes away by itself.
    useEffect(() => {
        if (!offlineReady) return;
        const timer = setTimeout(() => setOfflineReady(false), OFFLINE_NOTE_MS);
        return () => clearTimeout(timer);
    }, [offlineReady, setOfflineReady]);

    if (needRefresh) {
        return (
            <CornerBox
                icon={RefreshCw}
                title="Update available"
                text="Reload to get the newest version."
                onClose={() => setNeedRefresh(false)}
                action={{
                    label: isUpdating ? 'Updating…' : 'Reload to update',
                    icon: RefreshCw,
                    isBusy: isUpdating,
                    onClick: () => {
                        setIsUpdating(true);
                        void applyUpdate();
                    },
                }}
            />
        );
    }

    if (offlineReady) {
        return (
            <CornerBox
                icon={CircleCheck}
                title="Ready for offline"
                text="CalcSuite now works without a connection."
                onClose={() => setOfflineReady(false)}
            />
        );
    }

    return null;
}
