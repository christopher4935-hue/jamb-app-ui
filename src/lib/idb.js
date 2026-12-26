// Small key/value store for large data (questions and pictures). If the browser
// blocks IndexedDB the value is kept in memory, so the app still runs.
const memory = new Map()
let opening

const open = () => (opening ??= new Promise((resolve, reject) => {
  const request = indexedDB.open('jamb', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('kv')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
}))

async function run(mode, action) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', mode)
    const request = action(tx.objectStore('kv'))
    tx.oncomplete = () => resolve(request.result)
    tx.onerror = tx.onabort = () => reject(tx.error)
  })
}

export async function idbGet(key) {
  try {
    return (await run('readonly', (s) => s.get(key))) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

// Returns false when the value will not survive closing the app.
export async function idbSet(key, value) {
  memory.set(key, value)
  try {
    await run('readwrite', (s) => s.put(value, key))
    return true
  } catch {
    return false
  }
}

export async function idbDelete(key) {
  memory.delete(key)
  try {
    await run('readwrite', (s) => s.delete(key))
  } catch { /* nothing stored */ }
}
