import { useState } from 'react'
import { Card, PageTitle } from '../components/ui'

const FIELD = 'mt-1 min-h-11 w-full rounded-xl border border-line bg-card px-3 text-sm'
const within = (text, max) => text !== '' && Number(text) >= 0 && Number(text) <= max

export default function Calculator() {
  const [jamb, setJamb] = useState('')
  const [putme, setPutme] = useState('')
  const [share, setShare] = useState('50')
  const ready = within(jamb, 400) && within(putme, 100) && within(share, 100)
  const aggregate = ready ? (Number(jamb) / 400) * Number(share) + (Number(putme) / 100) * (100 - Number(share)) : null

  const field = (label, value, set) => (
    <label className="block text-sm font-semibold">{label}
      <input className={FIELD} type="number" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} />
    </label>
  )

  return (
    <>
      <PageTitle back="/">Aggregate calculator</PageTitle>
      <Card className="space-y-3">
        {field('JAMB score (out of 400)', jamb, setJamb)}
        {field('Post-UTME score (out of 100)', putme, setPutme)}
        {field('How much JAMB counts (%)', share, setShare)}
        <p className="text-xs text-muted">Schools calculate this differently. Some also count your O’level grades. Check your school’s method before relying on it.</p>
      </Card>
      <Card className="text-center">
        {ready
          ? <><p className="text-4xl font-black tabular-nums text-brand">{aggregate.toFixed(2)}%</p><p className="text-sm text-muted">JAMB {share}%, post-UTME {100 - Number(share)}%</p></>
          : <p className="text-sm text-muted">Enter both scores to see your aggregate.</p>}
      </Card>
    </>
  )
}
