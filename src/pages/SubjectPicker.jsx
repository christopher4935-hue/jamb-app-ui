import { useState } from 'react'
import { Check } from 'lucide-react'
import { getSubjects } from '../data'
import { COMPULSORY, SUBJECTS_PER_EXAM } from '../data/examRules'
import { useAsync } from '../lib/useAsync'
import { Button, PageTitle } from '../components/ui'
import { ErrorState, Loading } from '../components/States'

export default function SubjectPicker({ initial, onSave, welcome = false }) {
  const { loading, data, error, retry } = useAsync(getSubjects)
  const [selected, setSelected] = useState(initial ?? [COMPULSORY])

  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />

  const toggle = (name) => setSelected((prev) => {
    if (prev.includes(name)) return prev.filter((s) => s !== name)
    return prev.length < SUBJECTS_PER_EXAM ? [...prev, name] : prev
  })
  const left = SUBJECTS_PER_EXAM - selected.length

  return (
    <div className="space-y-3">
      <PageTitle back={welcome ? undefined : '/settings'}>{welcome ? 'Welcome. Pick your subjects' : 'Your subjects'}</PageTitle>
      <p className="text-sm text-muted">English is compulsory. Choose {SUBJECTS_PER_EXAM - 1} more.</p>
      {data.map(({ name }) => {
        const on = selected.includes(name)
        return (
          <button key={name} type="button" aria-pressed={on} disabled={name === COMPULSORY} onClick={() => toggle(name)}
            className={`flex min-h-12 w-full items-center justify-between rounded-xl border-2 bg-card px-3 text-left text-sm font-bold ${on ? 'border-brand' : 'border-line'}`}>
            {name}
            {on && <Check size={18} className="text-brand" />}
          </button>
        )
      })}
      <Button className="w-full" disabled={left > 0} onClick={() => onSave(selected)}>
        {left > 0 ? `Select ${left} more` : 'Save and continue'}
      </Button>
    </div>
  )
}
