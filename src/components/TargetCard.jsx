import { useState } from 'react'
import { getHistory } from '../data'
import { load, save } from '../lib/storage'
import { Bar, Button, Card } from './ui'

// Only full papers count, scored out of 400 like the real exam.
const mockScores = () => getHistory()
  .filter((r) => (r.type === 'mock' || r.type === 'weekly') && r.subjects.length === 4)
  .map((r) => r.subjects.reduce((sum, s) => sum + s.score, 0))

export default function TargetCard() {
  const [target, setTarget] = useState(() => load('jamb_target', null))
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const scores = mockScores()
  const best = scores.length ? Math.max(...scores) : null
  const value = Number(draft)
  const valid = Number.isInteger(value) && value >= 100 && value <= 400

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    save('jamb_target', value)
    setTarget(value)
    setEditing(false)
  }

  return (
    <Card>
      <h2 className="font-black">{target ? `Target score: ${target}` : 'Set a target score'}</h2>
      {target && !editing ? (
        <>
          <p className="mb-2 text-xs text-muted">
            {best === null ? 'Take a mock exam to see how close you are.'
              : best >= target ? `Reached. Your best mock is ${best} and your latest is ${scores[0]}.`
                : `Best mock ${best}, latest ${scores[0]}. ${target - best} to go.`}
          </p>
          <Bar pct={best === null ? 0 : Math.min(100, Math.round((best / target) * 100))} />
          <button type="button" className="mt-1 min-h-10 text-sm font-bold text-brand" onClick={() => { setDraft(String(target)); setEditing(true) }}>Change target</button>
        </>
      ) : (
        <form onSubmit={submit} className="mt-2 flex gap-2">
          <input className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 text-sm" inputMode="numeric" placeholder="100 to 400" aria-label="Target score" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" disabled={!valid}>Save</Button>
        </form>
      )}
    </Card>
  )
}
