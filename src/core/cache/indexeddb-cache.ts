import type { CachedTranslationRecord } from "./types";

const DB_NAME = "lenslate-cache";
const DB_VERSION = 1;
const STORE_NAME = "translations";

export class TranslationCache {
  private dbPromise: Promise<IDBDatabase> | null = null;

  async get(key: string): Promise<CachedTranslationRecord | null> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key);

      request.onsuccess = () => {
        resolve((request.result as CachedTranslationRecord | undefined) ?? null);
      };
      request.onerror = () => reject(request.error ?? new Error("Cache read failed."));
    });
  }

  async set(record: CachedTranslationRecord): Promise<void> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const request = transaction.objectStore(STORE_NAME).put(record);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error ?? new Error("Cache write failed."));
    });
  }

  async clear(): Promise<void> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const request = transaction.objectStore(STORE_NAME).clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error ?? new Error("Cache clear failed."));
    });
  }

  async count(): Promise<number> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("Cache count failed."));
    });
  }

  private openDatabase(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: "key" });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("Unable to open cache database."));
      });
    }

    return this.dbPromise;
  }
}

export const translationCache = new TranslationCache();
