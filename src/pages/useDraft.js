// The admin's working copy of the question file. It stays in this browser until
// it is exported and pushed; students see nothing before that.
import { useCallback, useEffect, useState } from 'react'
import { content, fetchInfo, fetchPack } from '../data/content'
import { idbDelete, idbGet, idbSet } from '../lib/idb'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export function useDraft() {
  const [state, setState] = useState({ loading: true })

  const open = useCallback(async () => {
    setState({ loading: true })
    const saved = await idbGet('draft')
    let published = null
    let version = null
    try {
      const info = await fetchInfo()
      published = await fetchPack(info)
      version = info.version
    } catch {
      if (!saved) return setState({ loading: false, failed: true })
    }
    if (saved && published && same(saved.pack, published)) await idbDelete('draft')
    const keep = saved && !(published && same(saved.pack, published))
    setState({
      loading: false,
      pack: keep ? saved.pack : published ?? content(),
      published,
      base: keep ? saved.base : version,
      stale: Boolean(keep && version && saved.base !== version),
      unsafe: false,
    })
  }, [])

  useEffect(() => { open() }, [open])

  const change = useCallback((next) => {
    setState((s) => {
      const pack = { ...s.pack, ...next(s.pack) }
      idbSet('draft', { pack, base: s.base }).then((kept) => !kept && setState((x) => ({ ...x, unsafe: true })))
      return { ...s, pack }
    })
  }, [])

  const discard = useCallback(async () => {
    await idbDelete('draft')
    await open()
  }, [open])

  return { ...state, change, discard, retry: open }
}

export function changes(pack, published) {
  if (!published) return null
  const before = new Map(published.questions.map((q) => [q.id, q]))
  const added = pack.questions.filter((q) => !before.has(q.id)).length
  const edited = pack.questions.filter((q) => before.has(q.id) && !same(q, before.get(q.id))).length
  const removed = published.questions.length - (pack.questions.length - added)
  const other = ['passages', 'videos', 'settings'].filter((key) => !same(pack[key], published[key]))
  return { added, edited, removed, other, any: added + edited + removed + other.length > 0 }
}
