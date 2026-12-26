// Storage can be unavailable or hold damaged data; neither should crash the app.
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    // Full or blocked storage: the app keeps working for this visit.
    return false
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to do.
  }
}
