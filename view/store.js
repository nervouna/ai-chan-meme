import { openDB } from "idb";

const storeName = "stickers";
const session = new Map();
let connection;

async function openLibrary() {
  return openDB("ai-chan-meme", 1, {
    upgrade(db) {
      const store = db.createObjectStore(storeName, { keyPath: "position", autoIncrement: true });
      store.createIndex("identity", "id", { unique: true });
    },
  });
}

function connect() {
  if (!connection) {
    connection = openLibrary().catch(() => null);
  }
  return connection;
}

export async function listFavorites() {
  const db = await connect();
  if (!db) return { temporary: true, items: [...session.values()] };
  return { temporary: false, items: await db.getAll(storeName) };
}

async function insert(tx, items) {
  let added = 0;
  const store = tx.store;
  const index = store.index("identity");
  try {
    for (const item of items) {
      if ((await index.getKey(item.id)) !== undefined) continue;
      await store.add(item);
      added++;
    }
  } catch (error) {
    tx.abort();
    throw error;
  }
  return added;
}

export async function addFavorites(items) {
  const db = await connect();
  if (!db) {
    const initial = session.size;
    for (const item of items) {
      if (!session.has(item.id)) session.set(item.id, item);
    }
    return { temporary: true, added: session.size - initial };
  }
  const tx = db.transaction(storeName, "readwrite");
  const [added] = await Promise.all([insert(tx, items), tx.done]);
  return { temporary: false, added };
}

export async function removeFavorite(item) {
  const db = await connect();
  if (db) await db.delete(storeName, item.position);
  else session.delete(item.id);
}
