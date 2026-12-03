// Settings go in localStorage. Image files go in IndexedDB, because localStorage
// only holds about 5 MB of text. Both stay on this device.
const STATE_KEY = 'focal-point:simple:v1'
const OLD_KEY = 'focal-point:v1' // the earlier editor: carry its backgrounds over
const DB_NAME = 'focal-point'
const STORE = 'images'
const TEMPLATE_STORE = 'template'

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY))
    if (saved) return saved
    const old = JSON.parse(localStorage.getItem(OLD_KEY))
    const versions = old?.layers
      .filter((layer) => layer.role === 'background')
      .map(({ id, imageId, name }) => ({ id, imageId, name }))
    return versions ? { versions } : null
  } catch {
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

function openDb(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 2)
    request.onupgradeneeded = () => {
      for (const name of [STORE, TEMPLATE_STORE]) {
        if (!request.result.objectStoreNames.contains(name)) {
          request.result.createObjectStore(name, { keyPath: 'id' })
        }
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run(mode, action, storeName = STORE, dbName = DB_NAME) {
  const db = await openDb(dbName)
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode)
      const request = action(tx.objectStore(storeName))
      tx.oncomplete = () => resolve(request.result)
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

const imageStore = (dbName) => ({
  getAll: () => run('readonly', (store) => store.getAll(), STORE, dbName),
  put: (record) => run('readwrite', (store) => store.put(record), STORE, dbName),
  delete: (id) => run('readwrite', (store) => store.delete(id), STORE, dbName),
  clear: () => run('readwrite', (store) => store.clear(), STORE, dbName),
})
export const mainImages = imageStore(DB_NAME)
// The cropping page keeps its own, so Clear everything on the main page leaves them alone.
export const croppingImages = imageStore('focal-point-cropping')

const CROPPING_KEY = 'focal-point:cropping:v1'
export function loadCropping() {
  try {
    return JSON.parse(localStorage.getItem(CROPPING_KEY))
  } catch {
    return null
  }
}
export function saveCropping(state) {
  try {
    localStorage.setItem(CROPPING_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export const getTemplate = () => run('readonly', (store) => store.get('current'), TEMPLATE_STORE)
export const putTemplate = (template) =>
  run('readwrite', (store) => store.put({ id: 'current', ...template }), TEMPLATE_STORE)
export const clearTemplate = () => run('readwrite', (store) => store.clear(), TEMPLATE_STORE)
