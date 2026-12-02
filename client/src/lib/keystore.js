// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/keystore.js
// Purpose : Persistent storage for secrets on THIS device, in the browser's
//           IndexedDB (database "enoclave-keys", one object store "kv").
//           IndexedDB can store CryptoKey objects directly (structured clone),
//           which is why the private key can stay non-extractable: it is never
//           turned into bytes, not even to save it. Exposes kvGet / kvSet /
//           kvDelete / kvClear. If IndexedDB is unavailable or blocked (some
//           private-browsing modes), everything silently falls back to an
//           in-memory Map and keystoreInfo.persistent becomes false, so the
//           login screen can warn that keys will be lost when the tab closes.
//           initKeystore() opens the database once at start-up so that flag is
//           correct before the first screen is shown. Nothing here is ever sent
//           to the server.
// =============================================================================
const DB_NAME = 'enoclave-keys';
const STORE = 'kv';

export const keystoreInfo = { persistent: true };

const memory = new Map();
let dbPromise = null;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB is unavailable'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('IndexedDB is blocked'));
      return undefined;
    }).catch((err) => {
      keystoreInfo.persistent = false;
      console.warn('[keystore] using temporary memory storage:', err.message);
      return null;
    });
  }
  return dbPromise;
}

function run(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result ?? null);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function initKeystore() {
  await openDb();
  return keystoreInfo.persistent;
}

export async function kvGet(key) {
  const db = await openDb();
  return db ? run(db, 'readonly', (s) => s.get(key)) : (memory.get(key) ?? null);
}

export async function kvSet(key, value) {
  const db = await openDb();
  if (db) await run(db, 'readwrite', (s) => s.put(value, key));
  else memory.set(key, value);
}

export async function kvDelete(key) {
  const db = await openDb();
  if (db) await run(db, 'readwrite', (s) => s.delete(key));
  else memory.delete(key);
}

export async function kvClear() {
  const db = await openDb();
  if (db) await run(db, 'readwrite', (s) => s.clear());
  memory.clear();
}

// File: client/src/lib/keystore.js
// End of file