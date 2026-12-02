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

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 2)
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

async function run(mode, action, storeName = STORE) {
  const db = await openDb()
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

export const getAllImages = () => run('readonly', (store) => store.getAll())
export const putImage = (record) => run('readwrite', (store) => store.put(record))
export const deleteImage = (id) => run('readwrite', (store) => store.delete(id))
export const clearImages = () => run('readwrite', (store) => store.clear())

export const getTemplate = () => run('readonly', (store) => store.get('current'), TEMPLATE_STORE)
export const putTemplate = (template) =>
  run('readwrite', (store) => store.put({ id: 'current', ...template }), TEMPLATE_STORE)
export const clearTemplate = () => run('readwrite', (store) => store.clear(), TEMPLATE_STORE)
