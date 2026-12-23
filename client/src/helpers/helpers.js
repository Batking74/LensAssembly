import { getImages } from "./apiClient";

export let domainCDNUrl = 'https://nazirsportfolio.com'

if (location.hostname === 'localhost') domainCDNUrl = '';

export const assetFolders = {
    projectPath: `${domainCDNUrl}/images/projects`,
    testimonialPath: `${domainCDNUrl}/images/people`,
    credentialPath: `${domainCDNUrl}/images/credentials`,
    servicePath: `${domainCDNUrl}/images/projects`,
    letterRecommendationPath: `${domainCDNUrl}/images/Letter_Recommendations`,
};

export const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export function base64ToFile(base64, fileName = "icon.png") {
    const [meta, data] = base64.split(",");
    const mime = meta.match(/:(.*?);/)[1];
    const binary = atob(data);
    const array = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
    }

    return new File([array], fileName, { type: mime });
}

export const fileToPDF = (file) => {
    if (!file) return null;

    // already a URL (blob or http)
    if (typeof file === 'string' && !file.includes(',')) return file;

    // ✅ base64 string
    if (typeof file === 'string') {
        const base64 = file.split(',')[1];
        const byteString = atob(base64);
        const byteArray = Uint8Array.from(byteString, char => char.charCodeAt(0));
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        return URL.createObjectURL(blob);
    }

    // ✅ File or Blob
    if (file instanceof Blob) return URL.createObjectURL(file);
    console.warn('Unsupported file type:', file);
    return null;
};

export const setActive = ({ children }, classList) => {
    // Grabbing each elements classList to see which one was active before, and removing the active class
    for(let c of children) c.children[0].classList[1] === 'active' && c.children[0].classList.remove('active');

    // Adding the active class to the new btn the user clicked on to filter
    classList.add('active');
}

const getImage = async (data) => await Promise.all(data.map(async d => {
    if (d.pdfKey) {
        const file = await getImages(d.pdfKey);
        d.PDF = file;
        d.pdfURL = fileToPDF(file);
    }
    const file = await getImages(d.key);
    d.Image = file;
    d.ImgURL = URL.createObjectURL(file);
}));

export const renderData = async (latest, setData) => {
    try {
        latest.letters && await getImage(latest.letters);
        latest.projects && await getImage(latest.projects);
        latest.services && await getImage(latest.services);
        latest.credentials && await getImage(latest.credentials);
        latest.testimonials && await getImage(latest.testimonials);
        setData(latest);
        return latest;
    }
    catch (error) {
        throw error;
    }
}