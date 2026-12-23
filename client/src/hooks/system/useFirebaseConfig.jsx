import { GoogleAuthProvider, OAuthProvider } from "firebase/auth";
export const appleProvider = new OAuthProvider("apple.com");
export const googleProvider = new GoogleAuthProvider();
import { domainUrl } from "../../helpers/AppSettings";
import { getData } from "../../helpers/database";
import { initializeApp } from "firebase/app";
import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";

// optional helper
const loadCachedDataFallback = async (error) => {
    console.warn("Failed to load data from server, loading data from IndexedDB (Offline):", error ?? '');
    // Attempt to load from IndexedDB if fetch fails
    const cachedOfflineData = await getData('OfflineData');
    return cachedOfflineData;
};

export function useFirebaseConfig() {
    const [cachedOfflineData, setCachedOfflineData] = useState(null);
    const [isOnline] = useState(navigator.onLine);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [auth, setAuth] = useState(null);

    useEffect(() => {
        const init = async () => {
            try {
                if (!isOnline) {
                    const cachedOfflineData = await loadCachedDataFallback();
                    setCachedOfflineData(cachedOfflineData);
                    return;
                }

                const res = await fetch(`${domainUrl}/api/ConfigCredentials`);
                const [firebaseConfig, extra] = await res.json();
                if (!firebaseConfig) throw new Error("Missing Firebase config");

                // Initialize Firebase with the fetched config
                const firebaseAuth = getAuth(initializeApp(firebaseConfig));
                setCachedOfflineData(extra);
                setAuth(firebaseAuth);
            } catch (err) {
                const cachedOfflineData = await loadCachedDataFallback(err);
                setCachedOfflineData(cachedOfflineData);
                setError(err);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    return { auth, cachedOfflineData, isOnline, loading, error };
}