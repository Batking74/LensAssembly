import { useCallback, useState } from "react";
import { dbAPI } from "../helpers/database";

export default function useOfflineSync({ stores, isOnline, getLatest, sort = {} }) {
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState({});

    const refresh = useCallback(async () => {
        setIsLoading(true);

        // Load cache
        const cached = {};

        for (const store of stores) {
            const items = await dbAPI.getAll(store);
            cached[store] = sort[store] ? items.sort(sort[store]) : items;
        }

        setData(cached);
        setIsLoading(false);

        // Background refresh only when online
        if (isOnline) {
            try {
                const latest = await getLatest();
                if (latest?.error) alert(latest.error);

                for (const store of stores) {
                    await dbAPI.clear(store);
                    await Promise.all(latest[store]?.map(item => dbAPI.put(store, item)));
                }
                setData(latest);
            } catch (err) {
                console.error(err);
            }
        }
    }, [stores, getLatest, sort]);

    return { data, isLoading, refresh };
}