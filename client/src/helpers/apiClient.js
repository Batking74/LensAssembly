import { cmsDomainURL, devToken, domainUrl } from "./AppSettings";

// Fetch from local backend in dev
export const getLatestBackup = async () => {
    const res = await fetch(`${domainUrl}/api/data/?projectName=LensAssembly`);
    return await res.json();
};

// Fetch from CNV in Production, Fetch from local backend in dev
export const getImages = async (key) => {
    const res = await fetch(`${cmsDomainURL}/api/images/${key}`, {
        headers: {
            Authorization: `Bearer ${devToken}`
        },
    });
    return await res.blob();
};