import { useState } from 'react'
import { getAllQuestions } from '../data'
import { href } from '../lib/router'
import { useAsync } from '../lib/useAsync'
import BulkUpload from './BulkUpload'
import { Button, Card } from '../components/ui'
import { Empty, ErrorState, Loading } from '../components/States'

// Screens only. Nothing saves until the database exists, and this page must be
// behind an admin login before it holds real data.
const TABS = [['', 'Overview'], ['questions', 'Questions'], ['upload', 'Upload'], ['users', 'Users']]
const FIELD = 'w-full rounded-lg border border-line bg-card px-3 py-2 text-sm'

export default function Admin({ tab = '' }) {
  return (
    <div className="mx-auto min-h-screen max-w-4xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black">Admin panel</h1>
        <a href={href('/')} className="text-sm font-semibold text-brand">Back to app</a>
      </div>
      <p className="rounded-xl border border-accent p-3 text-sm">Not connected to a database yet. Nothing here is saved.</p>
      <nav className="flex flex-wrap gap-2">
        {TABS.map(([key, label]) => (
          <a key={label} href={href(key ? `/admin/${key}` : '/admin')}
            className={`rounded-full px-4 py-2 text-sm font-bold ${tab === key ? 'bg-brand text-on-brand' : 'border border-line'}`}>
            {label}
          </a>
        ))}
      </nav>
      {tab === 'questions' ? <Questions /> : tab === 'upload' ? <Upload /> : tab === 'users' ? <Users /> : <Overview />}
    </div>
  )
}

const Overview = () => (
  <div className="grid gap-3 sm:grid-cols-2">
    {['Total sign-ups', 'New this week', 'Paying users', 'Revenue'].map((label) => (
      <Card key={label}>
        <p className="text-xs text-muted">{label}</p>
        <p className="text-2xl font-black">—</p>
      </Card>
    ))}
  </div>
)

function Upload() {
  const { loading, data, error, retry } = useAsync(getAllQuestions)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  return <BulkUpload existing={data} />
}

const Users = () => (
  <>
    <input className={FIELD} placeholder="Search by name, email or school" aria-label="Search users" />
    <Empty>Students appear here once sign-up is connected.</Empty>
  </>
)

function Questions() {
  const { loading, data, error, retry } = useAsync(getAllQuestions)
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [editing, setEditing] = useState(null)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  if (editing) return <QuestionForm question={editing} subjects={[...new Set(data.map((q) => q.subject))]} onClose={() => setEditing(null)} />

  const shown = data.filter((q) => (!subject || q.subject === subject) && q.text.toLowerCase().includes(search.toLowerCase()))
  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className={FIELD} placeholder="Search questions" aria-label="Search questions" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={FIELD} aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {[...new Set(data.map((q) => q.subject))].map((s) => <option key={s}>{s}</option>)}
        </select>
        <Button className="shrink-0" onClick={() => setEditing({ subject: 'English', topic: '', text: '', options: ['', '', '', ''], answer: 0, explanation: '' })}>Add question</Button>
      </div>
      <p className="text-xs text-muted">{shown.length} sample question{shown.length === 1 ? '' : 's'}</p>
      {shown.map((q) => (
        <Card key={q.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted">{q.subject}: {q.topic}</p>
            <p className="text-sm">{q.text}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={() => setEditing(q)}>Edit</Button>
            <Button variant="outline" disabled title="Needs the database">Remove</Button>
          </div>
        </Card>
      ))}
    </>
  )
}

function QuestionForm({ question, subjects, onClose }) {
  const [form, setForm] = useState(question)
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const missing = !form.topic.trim() || !form.text.trim() || form.options.some((o) => !o.trim())

  return (
    <Card className="space-y-3">
      <label className="block text-sm font-semibold">Subject
        <select className={FIELD} value={form.subject} onChange={(e) => set('subject', e.target.value)}>
          {subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">Topic
        <input className={FIELD} value={form.topic} onChange={(e) => set('topic', e.target.value)} />
      </label>
      <label className="block text-sm font-semibold">Question
        <textarea className={FIELD} rows={3} value={form.text} onChange={(e) => set('text', e.target.value)} />
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Options (mark the correct one)</legend>
        {form.options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <input type="radio" name="answer" aria-label={`Option ${i + 1} is correct`} checked={form.answer === i} onChange={() => set('answer', i)} />
            <input className={FIELD} aria-label={`Option ${i + 1}`} value={opt} onChange={(e) => set('options', form.options.map((o, j) => (j === i ? e.target.value : o)))} />
          </div>
        ))}
      </fieldset>
      <label className="block text-sm font-semibold">Explanation
        <textarea className={FIELD} rows={3} value={form.explanation} onChange={(e) => set('explanation', e.target.value)} />
      </label>
      <p className="text-xs text-muted">{missing ? 'Fill in the topic, question and all four options.' : 'Saving starts when the database is connected.'}</p>
      <div className="flex gap-2">
        <Button disabled>Save question</Button>
        <Button variant="outline" onClick={onClose}>Close</Button>
      </div>
    </Card>
  )
}
