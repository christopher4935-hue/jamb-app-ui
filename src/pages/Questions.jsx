import { useState } from 'react'
import { getAllQuestions, getBookmarks } from '../data'
import { useAsync } from '../lib/useAsync'
import { useStartSession } from '../lib/useStartSession'
import { Passage, Picture, Rich } from '../components/Content'
import { ReportLink } from '../components/WhatsApp'
import BookmarkButton from '../components/BookmarkButton'
import { Button, Card, PageTitle } from '../components/ui'
import { Empty, ErrorState, Loading } from '../components/States'

const FIELD = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 text-sm'
const PAGE = 20
const unique = (list) => [...new Set(list)]

export default function Questions({ savedOnly = false }) {
  const { loading, data, error, retry } = useAsync(getAllQuestions)
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [year, setYear] = useState('')
  const [saved, setSaved] = useState(getBookmarks)
  const [open, setOpen] = useState({})
  const [limit, setLimit] = useState(PAGE)
  const [start, feedback] = useStartSession()
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />

  const bySubject = data.filter((q) => !subject || q.subject === subject)
  const years = unique(data.map((q) => q.year).filter(Boolean)).sort().reverse()
  const term = search.trim().toLowerCase()
  const shown = bySubject.filter((q) =>
    (!savedOnly || saved.includes(q.id)) &&
    (!topic || q.topic === topic) &&
    (!year || String(q.year) === year) &&
    (!term || `${q.text} ${q.options.join(' ')}`.toLowerCase().includes(term)))
  const related = (q) => unique(data.filter((x) => x.subject === q.subject && x.topic !== q.topic).map((x) => x.topic))
  const change = (set) => (e) => {
    set(e.target.value)
    setLimit(PAGE)
  }

  return (
    <>
      <PageTitle back="/practice">{savedOnly ? 'Saved questions' : 'Past questions'}</PageTitle>
      <input className={FIELD} type="search" placeholder="Search questions" aria-label="Search questions" value={search} onChange={change(setSearch)} />
      <div className="flex gap-2">
        <select className={FIELD} aria-label="Subject" value={subject} onChange={(e) => { change(setSubject)(e); setTopic('') }}>
          <option value="">All subjects</option>
          {unique(data.map((q) => q.subject)).map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={FIELD} aria-label="Topic" value={topic} onChange={change(setTopic)}>
          <option value="">All topics</option>
          {unique(bySubject.map((q) => q.topic)).map((t) => <option key={t}>{t}</option>)}
        </select>
        {years.length > 0 && (
          <select className={FIELD} aria-label="Year" value={year} onChange={change(setYear)}>
            <option value="">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        )}
      </div>
      {savedOnly && saved.length > 0 && <Button className="w-full" onClick={() => start({ type: 'saved' })}>Practise saved questions</Button>}
      {feedback}
      {shown.length === 0 && <Empty>{savedOnly && saved.length === 0 ? 'Tap the bookmark on any question to save it here.' : 'No questions match.'}</Empty>}

      {shown.slice(0, limit).map((q) => (
        <Card key={q.id}>
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-muted">{q.subject}: {q.topic}</p>
            <BookmarkButton id={q.id} onChange={setSaved} />
          </div>
          <Passage id={q.id} />
          <p className="mb-2 text-sm font-bold"><Rich text={q.text} /></p>
          <Picture id={q.id} />
          {q.options.map((opt, i) => (
            <p key={i} className={`mb-1 rounded-lg border px-2 py-1.5 text-sm ${open[q.id] && i === q.answer ? 'border-good font-bold' : 'border-line'}`}>
              {'ABCD'[i]}. <Rich text={opt} />
            </p>
          ))}
          {open[q.id] && q.explanation && <p className="mt-2 text-xs text-muted"><Rich text={q.explanation} /></p>}
          {open[q.id] && related(q).length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted">Related topics:</span>
              {related(q).map((t) => (
                <button key={t} type="button" className="min-h-9 rounded-full border border-line px-3 font-semibold"
                  onClick={() => {
                    setSubject(q.subject)
                    setTopic(t)
                    setSearch('')
                    setLimit(PAGE)
                    window.scrollTo(0, 0)
                  }}>
                  {t}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="mt-1 min-h-10 text-sm font-bold text-brand" onClick={() => setOpen((o) => ({ ...o, [q.id]: !o[q.id] }))}>
            {open[q.id] ? 'Hide answer' : 'Show answer'}
          </button>
          <ReportLink question={q} />
        </Card>
      ))}
      {shown.length > limit && <Button variant="outline" className="w-full" onClick={() => setLimit(limit + PAGE)}>Show more</Button>}
    </>
  )
}
