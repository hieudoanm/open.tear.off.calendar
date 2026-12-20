const DB_NAME = 'open-tear-off-calendar';
const STORE_NAME = 'slideshow-photos';

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const withStore = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = action(transaction.objectStore(STORE_NAME));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
};

export const addPhoto = (blob: Blob): Promise<IDBValidKey> =>
  withStore('readwrite', (store) => store.add(blob));

export const photoCount = (): Promise<number> =>
  withStore('readonly', (store) => store.count());

export const allPhotoKeys = (): Promise<IDBValidKey[]> =>
  withStore('readonly', (store) => store.getAllKeys());

export const photoByKey = (key: IDBValidKey): Promise<Blob | undefined> =>
  withStore(
    'readonly',
    (store) => store.get(key) as IDBRequest<Blob | undefined>
  );

export const clearPhotos = (): Promise<undefined> =>
  withStore('readwrite', (store) => store.clear());
