// Draft photos for the write page. The cropped JPEGs are too big for localStorage, so they live in IndexedDB.
// Browser-only; every function fails soft (private mode, storage blocked) and just returns nothing.

import { PHOTO_LIMITS, cleanMeta, type PhotoMeta } from '$lib/photos';

export interface DraftPhoto {
	blob: Blob;
	w: number;
	h: number;
	meta: PhotoMeta;
}

const DB_NAME = 'my-letter';
const STORE = 'drafts';
const KEY = 'photos:v1';

function open(): Promise<IDBDatabase | null> {
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(DB_NAME, 1);
			req.onupgradeneeded = () => req.result.createObjectStore(STORE);
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
			req.onblocked = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T | null> {
	const db = await open();
	if (!db) return null;
	return new Promise((resolve) => {
		try {
			const req = fn(db.transaction(STORE, mode).objectStore(STORE));
			req.onsuccess = () => resolve(req.result as T);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		} finally {
			db.close();
		}
	});
}

export async function saveDraftPhotos(photos: DraftPhoto[]): Promise<void> {
	if (!photos.length) return clearDraftPhotos();
	await run('readwrite', (s) => s.put(photos.slice(0, PHOTO_LIMITS.max), KEY));
}

export async function loadDraftPhotos(): Promise<DraftPhoto[]> {
	const raw = await run<unknown>('readonly', (s) => s.get(KEY));
	if (!Array.isArray(raw)) return [];
	return raw
		.filter((p) => p && p.blob instanceof Blob && p.blob.size > 0 && p.blob.size <= PHOTO_LIMITS.maxBytes)
		.slice(0, PHOTO_LIMITS.max)
		.map((p) => ({ blob: p.blob, w: Number(p.w) || 1200, h: Number(p.h) || 1200, meta: cleanMeta(p.meta) }));
}

export async function clearDraftPhotos(): Promise<void> {
	await run('readwrite', (s) => s.delete(KEY));
}
