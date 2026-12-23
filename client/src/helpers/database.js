const DB_NAME = 'LensAssemblyCMS';
const DB_VERSION = 1;

const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            createStore(db, 'media', 'galleryId', 'sortOrder');
            createStore(db, 'faqs', 'sortOrder');
            createStore(db, 'categories', 'galleryId');
            createStore(db, 'galleries', 'parentId');
            createStore(db, 'mediaFiles');
        };
    });
};

const dbOp = async (storeName, mode, operation) => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        const request = operation(store);

        transaction.oncomplete = () => resolve(request ? request.result : undefined);
        transaction.onerror = () => reject(transaction.error);
    });
};

export const dbAPI = {
    get: (storeName, key) =>
        dbOp(storeName, "readonly", store => store.get(key)),

    getAll: (storeName) =>
        dbOp(storeName, "readonly", store => store.getAll()),

    getByIndex: (storeName, indexName, value) =>
        dbOp(storeName, "readonly", store => store.index(indexName).getAll(value)),

    put: (storeName, item) =>
        dbOp(storeName, "readwrite", store => store.put(item)),

    delete: (storeName, id) =>
        dbOp(storeName, "readwrite", store => store.delete(id)),

    clear: (storeName) =>
        dbOp(storeName, "readwrite", store => store.clear()),
    // NEW: Bulk sanitization method
    sanitizeMediaStore: async (data) => {
        const sanitizedMedia = data.media.map(item => ({
            ...item,
            subGalleryId: item.subGalleryId ?? false,
            link: item.link ?? ""
        }));
        const sanitizedGallery = data.galleries.map(item => ({
            ...item,
            visibility: item.visibility ?? true,
        }));

        await Promise.all(sanitizedMedia.map(item => dbAPI.put('media', item)));
        await Promise.all(sanitizedGallery.map(item => dbAPI.put('galleries', item)));
    }
};

export const createStore = (database, STORE_NAME, index1, index2) => {
    if (!database.objectStoreNames.contains(STORE_NAME)) {
        // Create an object store to hold income records. Use 'id' as the key path.
        const store = database.createObjectStore(STORE_NAME, { keyPath: STORE_NAME === 'mediaFiles' ? 'key' : 'id' });
        if (index1) store.createIndex(index1, index1, { unique: false });
        if (index2) store.createIndex(index2, index2, { unique: false });
        console.log(`Object store '${STORE_NAME}' created.`);
    }
}