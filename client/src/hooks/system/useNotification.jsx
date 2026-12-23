import { createContext, useContext, useState, useCallback } from "react";

// Global context for app-wide notifications
const NotificationContext = createContext(null);

// Provides notification state and helper to the app
export function NotificationProvider({ children }) {
    const [modalMessage, setModalMessage] = useState(null);

    // Show a notification and auto-hide it after 5 seconds
    const showNotification = useCallback((type, text) => {
        setModalMessage({ type, text });
        const snackbar = document.querySelector('.update-snackbar');
        setTimeout(() => {
            // Actually remove after fade-out duration
            if (snackbar) snackbar.classList.add('fade-out');
            setModalMessage(null);
        }, type === 'refresh' ? 20000 : 5000);
    }, []);
    return <NotificationContext.Provider value={{ modalMessage, showNotification }}>{children}</NotificationContext.Provider>
}

// Hook to access notification state anywhere in the app
export function useNotification() {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error("useNotification must be used inside NotificationProvider");
    return ctx;
}