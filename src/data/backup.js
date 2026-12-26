// Moves a student's progress to another phone without an account.
import { load, save } from '../lib/storage'

const isList = Array.isArray
const isObject = (v) => Boolean(v) && typeof v === 'object' && !isList(v)
const isResult = (r) => isObject(r) && typeof r.id === 'string' && Number.isFinite(r.finishedAt)
  && isList(r.subjects) && r.subjects.every((s) => isObject(s) && typeof s.name === 'string' && Number.isFinite(s.score))
  && isList(r.items) && r.items.length > 0
  && r.items.every((i) => isObject(i) && typeof i.text === 'string' && isList(i.options) && i.options.every((o) => typeof o === 'string'))

// Every saved key, with the check a restored value must pass.
const KEYS = {
  jamb_subjects: (v) => isList(v) && v.every((s) => typeof s === 'string'),
  jamb_history: (v) => isList(v) && v.every(isResult),
  jamb_bookmarks: isList,
  jamb_daily: isObject,
  jamb_weekly: isObject,
  jamb_theme: (v) => typeof v === 'boolean',
  jamb_text: (v) => typeof v === 'string',
  jamb_target: Number.isFinite,
}

export function makeBackup() {
  const data = {}
  for (const key of Object.keys(KEYS)) {
    const value = load(key, null)
    if (value !== null) data[key] = value
  }
  return JSON.stringify({ app: 'jamb-prep', made: Date.now(), data })
}

export function readBackup(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    file = null
  }
  const data = file?.app === 'jamb-prep' && isObject(file.data) ? file.data : null
  if (!data || !Object.entries(data).every(([key, value]) => KEYS[key]?.(value))) {
    throw new Error('That is not a JAMB Prep backup file.')
  }
  return { made: file.made, data, results: data.jamb_history?.length ?? 0 }
}

// Results and bookmarks are added to what is on this phone; settings are replaced.
export function restoreBackup({ data }) {
  const history = new Map([...(data.jamb_history ?? []), ...load('jamb_history', [])].map((r) => [r.id, r]))
  const merged = {
    ...data,
    jamb_history: [...history.values()].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 30),
    jamb_bookmarks: [...new Set([...load('jamb_bookmarks', []), ...(data.jamb_bookmarks ?? [])])],
    jamb_daily: { ...data.jamb_daily, ...load('jamb_daily', {}) },
    jamb_weekly: { ...data.jamb_weekly, ...load('jamb_weekly', {}) },
  }
  const saved = Object.entries(merged).map(([key, value]) => save(key, value))
  if (saved.includes(false)) throw new Error('This phone could not save the backup. Free some storage and try again.')
}
