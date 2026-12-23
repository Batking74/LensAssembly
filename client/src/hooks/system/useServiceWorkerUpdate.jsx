import { useEffect, useState } from 'react';

export default function useServiceWorkerUpdate() {
    const [updateAvailable, setUpdateAvailable] = useState(false);
    const [waitingWorker, setWaitingWorker] = useState(null);

    // Reusable function for setting update state
    const notifyUpdateAvailable = (worker) => {
        setWaitingWorker(worker);
        setUpdateAvailable(true);
    };

    useEffect(() => {
        if ('serviceWorker' in navigator) {
            const listenForWaitingSW = async () => {
                try {
                    const registration = await navigator.serviceWorker.ready;

                    // If there’s already a waiting SW (from a previous update), notify immediately
                    if (registration.waiting) notifyUpdateAvailable(registration.waiting);

                    // Listen for new SWs being installed
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        if (!newWorker) return;

                        // Listen for state changes on the new worker
                        newWorker.addEventListener('statechange', () => {
                            // When the new SW is installed and there's an existing controller (update scenario)
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) { notifyUpdateAvailable(newWorker); }
                        })
                    });
                } catch (err) {
                    console.error('Error checking service worker update:', err);
                }
            };
            listenForWaitingSW();
        }
    }, []);

    return { updateAvailable };
}