import { useEffect, useState } from "react";

// Tracks whether the PWA install prompt is available
export default function usePwaInstallAvailability() {
    const [isInstalled, setIsInstalled] = useState(false);
    const [CanInstall, setCanInstall] = useState(false);

    // Trigger the PWA install prompt, and install PWA if user confirms
    const installApp = async (showNotification) => {
        const promptEvent = globalThis.deferredPwaPrompt;

        // Trigger the native install popup
        promptEvent.prompt();

        // Wait for user choice
        const result = await promptEvent.userChoice;
        if (result.outcome === "accepted") showNotification('success', `Portfolio successfully installed on your device!`);
        else console.log("User dismissed install 😐");

        // Clear it so the prompt can’t be called twice
        globalThis.deferredPwaPrompt = null;
    }

    useEffect(() => {
        /**
         * Handler for the PWA install prompt. This captures the `beforeinstallprompt`
         * event and stores it so we can trigger it later
         */
        const handler = (e) => {
            e.preventDefault();
            globalThis.deferredPwaPrompt = e; // Save the event for later use
            setCanInstall(true); // Update state so UI can show an "Install" button
        };

        const appInstalledHandler = () => {
            setIsInstalled(true);
            setCanInstall(false);
        };

        // Listen for the PWA install prompt event
        globalThis.addEventListener("beforeinstallprompt", handler);
        globalThis.addEventListener("appinstalled", appInstalledHandler);

        // Check if already installed (standalone mode)
        if (globalThis.matchMedia("(display-mode: standalone)").matches || globalThis.navigator.standalone === true) setIsInstalled(true);

        return () => {
            globalThis.removeEventListener("beforeinstallprompt", handler);
            globalThis.removeEventListener("appinstalled", appInstalledHandler);
        }
    }, []); // Empty dependency array for one-time setup

    return { canInstall: CanInstall && !isInstalled, installApp };
}