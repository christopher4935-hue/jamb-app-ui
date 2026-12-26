// The questions, passages and videos kept on this device, and how they arrive.
import { useSyncExternalStore } from 'react'
import { IS_APP, LIVE_SITE } from '../appConfig'
import { idbGet, idbSet } from '../lib/idb'
import { load } from '../lib/storage'
import { packProblems } from './validate'

const EMPTY = { subjects: [], questions: [], passages: [], videos: [], settings: {} }
let current = { version: null, pack: EMPTY, byId: new Map(), passages: new Map() }
const listeners = new Set()

function apply({ version, pack }) {
  current = {
    version, pack,
    byId: new Map(pack.questions.map((q) => [q.id, q])),
    passages: new Map(pack.passages.map((p) => [p.id, p])),
  }
  listeners.forEach((fn) => fn())
}

export const content = () => current.pack
export const findQuestion = (id) => current.byId.get(id) ?? null
export const findPassage = (id) => current.passages.get(id) ?? null

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useContentVersion = () => useSyncExternalStore(subscribe, () => current.version)

export async function openContent() {
  const saved = await idbGet('pack')
  if (saved && !packProblems(saved.pack).length) apply(saved)
  if (IS_APP) await installBundled().catch(() => {})
  return current.version !== null
}

// The Android app ships with the questions inside. Install them on first run,
// and again when a Play Store update brings a different set.
async function installBundled() {
  const info = await fetchInfo()
  if (current.version !== null && (await idbGet('bundled')) === info.version) return
  await downloadContent(info)
  await idbSet('bundled', info.version)
}

export async function fetchInfo(base = '') {
  const response = await fetch(`${base}/version.json`, { cache: 'no-store' })
  if (!response.ok) throw new Error('Could not reach the server.')
  return response.json()
}

export async function fetchPack(info, base = '', onProgress) {
  const response = await fetch(`${base}/content/pack.json?v=${info.version}`, { cache: 'no-store' })
  if (!response.ok) throw new Error('Could not download the questions.')
  let text = ''
  if (onProgress && response.body) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      received += value.length
      text += decoder.decode(value, { stream: true })
      onProgress(Math.min(99, Math.round((received / info.bytes) * 100)))
    }
    text += decoder.decode()
  } else text = await response.text()
  const pack = JSON.parse(text)
  if (packProblems(pack).length) throw new Error('The downloaded file is damaged. Try again later.')
  return pack
}

async function install(info, base, onProgress) {
  const next = { version: info.version, pack: await fetchPack(info, base, onProgress) }
  await idbSet('pack', next)
  apply(next)
}

// The first download. The Android app carries a copy inside it.
export async function downloadContent(info, onProgress) {
  await install(info, '', onProgress)
  navigator.storage?.persist?.().catch(() => {})
}

// An unfinished paper from the last day keeps its questions until it is done.
const paperOpen = () => {
  const session = load('jamb_session', null)
  return Boolean(session) && Date.now() - Number(session.id) < 86400000
}

let checking = false
// Resolves to 'updated', 'current' or 'later'. Rejects when offline.
export async function updateContent() {
  if (checking || paperOpen()) return 'later'
  if (IS_APP && !LIVE_SITE) return 'current'
  checking = true
  try {
    const base = IS_APP ? LIVE_SITE : ''
    const info = await fetchInfo(base)
    if (info.version === current.version) return 'current'
    await install(info, base)
    return 'updated'
  } finally {
    checking = false
  }
}
