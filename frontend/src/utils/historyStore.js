// Chat history saved in the browser (IndexedDB), private to this
// browser profile. Two stores:
//   chats: metadata + messages (small; read to build the sidebar)
//   files: the uploaded file itself, keyed by chat id, so a chat can
//          be re-uploaded after the backend has restarted.

const DB_NAME = "datasense-ai";
const DB_VERSION = 1;

// Files above this are not stored; their chat is still saved, but has
// to be re-uploaded to continue after a server restart.
export const MAX_FILE_BYTES = 50 * 1024 * 1024;

let dbPromise = null;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("chats")) {
          db.createObjectStore("chats", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("files")) {
          db.createObjectStore("files");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    // Let a later call retry if opening failed (e.g. private mode).
    dbPromise.catch(() => (dbPromise = null));
  }
  return dbPromise;
}

function done(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function store(db, name, mode = "readonly") {
  return db.transaction(name, mode).objectStore(name);
}

export async function listChats() {
  const db = await openDb();
  const all = await done(store(db, "chats").getAll());
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveChat(chat) {
  const db = await openDb();
  await done(store(db, "chats", "readwrite").put(chat));
}

export async function saveFile(id, file) {
  const db = await openDb();
  await done(store(db, "files", "readwrite").put(file, id));
}

export async function getFile(id) {
  const db = await openDb();
  return done(store(db, "files").get(id));
}

export async function deleteChat(id) {
  const db = await openDb();
  const tx = db.transaction(["chats", "files"], "readwrite");
  tx.objectStore("chats").delete(id);
  tx.objectStore("files").delete(id);
  await new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

export function newChatId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
