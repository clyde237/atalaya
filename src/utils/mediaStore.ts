const DB_NAME = 'atalaya-studio-media-v1';
const STORE_NAME = 'assets';

export type MediaAssetKey =
  | 'logo'
  | 'video'
  | 'exterieur'
  | 'hall'
  | 'bureau'
  | 'projets'
  | 'studio'
  | 'regie'
  | 'montage'
  | 'galerie'
  | 'showroom';

export interface StoredMediaRecord {
  key: MediaAssetKey;
  filename: string;
  blob: Blob;
  updatedAt: number;
}

export interface HydratedStudioMedia {
  logoUrl?: string;
  videoUrl?: string;
  roomUrls: Record<string, string>;
  loadedFilenames: Partial<Record<MediaAssetKey, string>>;
  objectUrls: string[];
}

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Erreur ouverture IndexedDB'));
  });
}

export function matchStudioFilename(filename: string): MediaAssetKey | null {
  const normalized = filename
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalized.includes('logo')) return 'logo';
  if (normalized.endsWith('.mp4') || normalized.includes('visite')) return 'video';
  if (normalized.includes('exterieur')) return 'exterieur';
  if (normalized.includes('hall')) return 'hall';
  if (normalized.includes('bureau')) return 'bureau';
  if (normalized.includes('projet')) return 'projets';
  if (normalized.includes('studio_photo') || normalized.includes('studio-photo') || normalized.includes('photo')) {
    return 'studio';
  }
  if (normalized.includes('regie')) return 'regie';
  if (normalized.includes('montage')) return 'montage';
  if (normalized.includes('galerie')) return 'galerie';
  if (normalized.includes('showroom')) return 'showroom';
  return null;
}

export async function saveMediaRecords(records: StoredMediaRecord[]): Promise<void> {
  if (records.length === 0) return;
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const rec of records) {
        store.put(rec);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful silent fallback if browser restricts storage in private mode
  }
}

export async function loadPersistedMedia(): Promise<HydratedStudioMedia> {
  const result: HydratedStudioMedia = {
    roomUrls: {},
    loadedFilenames: {},
    objectUrls: [],
  };

  try {
    const db = await openMediaDB();
    const records = await new Promise<StoredMediaRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredMediaRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();

    for (const rec of records) {
      if (!rec.blob) continue;
      const url = URL.createObjectURL(rec.blob);
      result.objectUrls.push(url);
      result.loadedFilenames[rec.key] = rec.filename;

      if (rec.key === 'logo') {
        result.logoUrl = url;
      } else if (rec.key === 'video') {
        result.videoUrl = url;
      } else {
        result.roomUrls[rec.key] = url;
      }
    }
  } catch {
    // Ignore storage unavailability
  }

  return result;
}

export async function clearPersistedMedia(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage unavailability
  }
}
