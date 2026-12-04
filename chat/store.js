/* ================= store.js — IndexedDB + settings ================= */
const DB_NAME = 'mahmoud-ai', DB_VER = 1;
let _db = null;

function openDB() {
  return new Promise((res, rej) => {
    if (_db) return res(_db);
    if (!('indexedDB' in window)) return rej(new Error('no-idb'));
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('chats')) db.createObjectStore('chats', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv', { keyPath: 'k' });
    };
    req.onsuccess = () => { _db = req.result; res(_db); };
    req.onerror = () => rej(req.error);
  });
}
async function idbAll(store) {
  try {
    const db = await openDB();
    return await new Promise((res, rej) => {
      const r = db.transaction(store).objectStore(store).getAll();
      r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error);
    });
  } catch (e) { return lsAll(store); }
}
async function idbPut(store, val) {
  try {
    const db = await openDB();
    return await new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(val);
      tx.oncomplete = () => res(val); tx.onerror = () => rej(tx.error);
    });
  } catch (e) { lsPut(store, val); }
}
async function idbDel(store, key) {
  try {
    const db = await openDB();
    return await new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    });
  } catch (e) { lsDel(store, key); }
}
async function idbClear(store) {
  try {
    const db = await openDB();
    return await new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
    });
  } catch (e) { localStorage.removeItem('mai.' + store); }
}
/* localStorage fallback so the app still works in private windows */
function lsAll(store) { try { return JSON.parse(localStorage.getItem('mai.' + store) || '[]'); } catch (e) { return []; } }
function lsPut(store, val) {
  const all = lsAll(store).filter(x => x.id !== val.id); all.push(val);
  localStorage.setItem('mai.' + store, JSON.stringify(all));
}
function lsDel(store, key) {
  localStorage.setItem('mai.' + store, JSON.stringify(lsAll(store).filter(x => x.id !== key)));
}

const uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------------- settings ---------------- */
const DEFAULT_SETTINGS = {
  theme: 'dark', lang: 'ar', botName: 'محمود AI', avatar: '✦',
  search: true, autoSpeak: false, agent: false, voice: false, compare: false
};
let S = Object.assign({}, DEFAULT_SETTINGS, JSON.parse(localStorage.getItem('mai.settings') || '{}'));
function saveSettings() { localStorage.setItem('mai.settings', JSON.stringify(S)); }

/* ---------------- app state ---------------- */
const State = {
  chats: [],          // {id, projectId, title, createdAt, updatedAt, messages:[{id,role,content,ts,sources,suggestions,model,error}]}
  projects: [],       // {id, name, color, createdAt}
  currentId: null,    // chat id
  projectId: null,    // active project filter (null = all)
  attachments: [],    // {name, text, kind}
  busy: false,
  controller: null,
  agentPlan: null
};
const getChat = id => State.chats.find(c => c.id === id) || null;

async function loadAll() {
  State.chats = (await idbAll('chats')).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  State.projects = (await idbAll('projects')).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}
async function saveChat(chat) {
  chat.updatedAt = Date.now();
  const i = State.chats.findIndex(c => c.id === chat.id);
  if (i >= 0) State.chats[i] = chat; else State.chats.unshift(chat);
  State.chats.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  await idbPut('chats', chat);
}
async function saveProject(p) { State.projects.push(p); await idbPut('projects', p); }
