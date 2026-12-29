import { useEffect, useId, useSyncExternalStore } from 'react';

let queue: string[] = [];
const listeners = new Set<() => void>();

function setQueue(next: string[]) {
    queue = next;
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/**
 * True when it is this box's turn in the corner of the screen. The first box to arrive
 * stays until it is closed, so a button never changes under someone's finger.
 */
export function useCornerTurn(): boolean {
    const id = useId();

    useEffect(() => {
        setQueue([...queue, id]);
        return () => setQueue(queue.filter((other) => other !== id));
    }, [id]);

    return useSyncExternalStore(subscribe, () => queue[0] === id);
}
