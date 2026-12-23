import { useCallback, useEffect, useState } from "react";

export default function useCachedMedia({ enabled, key, db, download, store = "mediaFiles" }) {
    const [fetching, setFetching] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [cached, setCached] = useState(false);
    const [error, setError] = useState(null);
    const [src, setSrc] = useState(null);

    useEffect(() => {
        if (!enabled || !key) return;

        let cancelled = false;
        let objectUrl = null;

        setLoaded(false);

        const load = async () => {
            try {
                setFetching(true);

                const existing = await db.get(store, key);

                if (existing) {
                    objectUrl = URL.createObjectURL(existing.blob);

                    if (!cancelled) {
                        setCached(true);
                        setSrc(objectUrl);
                        setFetching(false);
                    }

                    return;
                }

                const blob = await download(key);

                if (cancelled) return;

                await db.put(store, { key, blob });

                objectUrl = URL.createObjectURL(blob);

                setSrc(objectUrl);
                setFetching(false);
            } catch (err) {
                if (!cancelled) {
                    setError(err);
                    setFetching(false);
                }
            }
        };

        load();

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [enabled, key, db, download, store]);

    const onLoad = useCallback(() => {
        setLoaded(true);
    }, []);

    return {
        src,
        fetching,
        loaded,
        cached,
        error,
        onLoad,
        className: loaded
            ? "blur-0 opacity-100 transition-[filter,opacity,transform] duration-700 ease-out"
            : "blur-md opacity-0 scale-[1.02] transition-[filter,opacity,transform] duration-700 ease-out",
        // className: loaded ? "media-loaded" : "media-loaded",
    };
}