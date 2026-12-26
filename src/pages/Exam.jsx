import { useCallback, useEffect, useRef, useState } from 'react'
import { getSession, saveSession, submitSession, toggleFlag } from '../data'
import { Flag } from 'lucide-react'
import { clock, TYPE_LABEL } from '../lib/format'
import { href, navigate } from '../lib/router'
import { Picture, Rich, Passage } from '../components/Content'
import BookmarkButton from '../components/BookmarkButton'
import { Button, Card, Dialog } from '../components/ui'
import { Empty } from '../components/States'

const KEYS = ['a', 'b', 'c', 'd']

export default function Exam() {
  const [session, setSession] = useState(getSession)
  if (!session) {
    return (
      <div className="mx-auto max-w-md p-4">
        <Empty>There is no exam in progress. <a className="font-bold text-brand" href={href('/')}>Go home</a></Empty>
      </div>
    )
  }
  return <Paper session={session} setSession={setSession} />
}

function Paper({ session, setSession }) {
  const { questions, current, answers, endsAt } = session
  const [now, setNow] = useState(Date.now)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [unsaved, setUnsaved] = useState(false)
  const lastTick = useRef(Date.now())
  const latest = useRef(session)
  const submitting = useRef(false)

  // All changes go through here, so time is always added to the right question.
  const update = useCallback((change = {}) => {
    const prev = latest.current
    const t = prev.endsAt ? Math.min(Date.now(), prev.endsAt) : Date.now()
    const spent = Math.max(0, t - lastTick.current)
    lastTick.current = t
    const id = prev.questions[prev.current].id
    const next = { ...prev, times: { ...prev.times, [id]: (prev.times[id] ?? 0) + spent }, ...change }
    latest.current = next
    setUnsaved(!saveSession(next))
    setSession(next)
  }, [setSession])

  const submit = useCallback(async () => {
    if (submitting.current) return
    submitting.current = true
    update()
    try {
      const result = await submitSession(latest.current)
      navigate(`/results/${result.id}`, { replace: true })
    } catch (e) {
      submitting.current = false
      setError(getSession() ? 'Could not submit. Your answers are safe, so try again.' : e.message)
    }
  }, [update])

  useEffect(() => {
    const tick = () => {
      setNow(Date.now())
      update()
      if (latest.current.endsAt && Date.now() >= latest.current.endsAt) submit()
    }
    tick()
    const timer = setInterval(tick, 1000)
    // Time away from the screen is not study time on a question (the exam
    // countdown still runs). Save on the way out in case the app is closed.
    const visibility = () => {
      if (document.visibilityState === 'hidden') update()
      else {
        lastTick.current = Date.now()
        tick()
      }
    }
    const leaving = () => update()
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', leaving)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', leaving)
      clearInterval(timer)
      if (!submitting.current) update()
    }
  }, [update, submit])

  const goTo = useCallback((i) => {
    if (i >= 0 && i < latest.current.questions.length) update({ current: i })
  }, [update])

  const choose = useCallback((i) => {
    const s = latest.current
    const q = s.questions[s.current]
    if (i < q.options.length) update({ answers: { ...s.answers, [q.id]: i } })
  }, [update])

  // Same keys as the real JAMB CBT: A-D to answer, N next, P previous, S submit.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (KEYS.includes(key)) choose(KEYS.indexOf(key))
      else if (key === 'n') goTo(latest.current.current + 1)
      else if (key === 'p') goTo(latest.current.current - 1)
      else if (key === 's') setConfirming(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, goTo])

  const q = questions[current]
  const subjects = [...new Set(questions.map((x) => x.subject))]
  const inSubject = questions.map((x, i) => ({ ...x, i })).filter((x) => x.subject === q.subject)
  const unanswered = questions.length - Object.keys(answers).length
  const left = endsAt ? endsAt - now : null
  const flags = session.flags ?? {}
  const flagged = Object.keys(flags).length

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-8">
      <header className="sticky top-0 z-30 -mx-4 border-b border-line bg-bg px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <a href={href('/')} className="text-sm font-semibold text-muted">Leave</a>
          {left === null
            ? <span className="text-sm font-bold">{TYPE_LABEL[session.type]}</span>
            : <span role="timer" className={`text-xl font-black tabular-nums ${left < 300000 ? 'text-bad' : ''}`}>{clock(left)}</span>}
          <Button className="!min-h-9 !py-1.5" onClick={() => setConfirming(true)}>Submit</Button>
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {subjects.map((s) => (
            <button key={s} type="button" onClick={() => goTo(questions.findIndex((x) => x.subject === s))}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${s === q.subject ? 'bg-brand text-on-brand' : 'border border-line'}`}>
              {s}
            </button>
          ))}
        </div>
      </header>

      {unsaved && <p role="alert" className="mt-3 text-sm font-semibold text-bad">This phone is not saving your answers. Keep the app open until you submit, and free some storage.</p>}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-bad">{error}</p>}

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs font-semibold text-muted">
          {q.subject}: question {inSubject.findIndex((x) => x.i === current) + 1} of {inSubject.length}
        </p>
        <span className="flex items-center gap-1">
          <button type="button" aria-pressed={Boolean(flags[q.id])} onClick={() => update({ flags: toggleFlag(flags, q.id) })}
            className={`flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-bold ${flags[q.id] ? 'text-accent' : 'text-muted'}`}>
            <Flag size={16} fill={flags[q.id] ? 'currentColor' : 'none'} /> {flags[q.id] ? 'Flagged' : 'Flag'}
          </button>
          <BookmarkButton key={q.id} id={q.id} />
        </span>
      </div>
      <Card className="mt-1">
        <Passage id={q.id} open />
        <p className="font-bold"><Rich text={q.text} /></p>
        <Picture id={q.id} />
        <div className="mt-4 space-y-2">
          {q.options.map((opt, i) => (
            <button key={i} type="button" aria-pressed={answers[q.id] === i} onClick={() => choose(i)}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left ${answers[q.id] === i ? 'border-brand bg-brand/10' : 'border-line'}`}>
              <span className="font-black text-muted">{KEYS[i].toUpperCase()}</span>
              <span className="min-w-0 overflow-x-auto"><Rich text={opt} /></span>
            </button>
          ))}
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button variant="outline" disabled={current === 0} onClick={() => goTo(current - 1)}>Previous</Button>
        <Button variant="outline" disabled={current === questions.length - 1} onClick={() => goTo(current + 1)}>Next</Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Jump to question">
        {inSubject.map((x, n) => (
          <button key={x.id} type="button" onClick={() => goTo(x.i)}
            aria-label={`Question ${n + 1}${answers[x.id] === undefined ? '' : ', answered'}${flags[x.id] ? ', flagged' : ''}`}
            className={`relative h-10 w-10 rounded-lg border-2 text-sm font-bold ${x.i === current ? 'border-accent' : 'border-line'} ${answers[x.id] === undefined ? '' : 'bg-brand text-on-brand'}`}>
            {n + 1}
            {flags[x.id] && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-accent" />}
          </button>
        ))}
      </div>

      {confirming && (
        <Dialog title="Submit now?" confirm="Submit" onCancel={() => setConfirming(false)} onConfirm={submit}>
          {unanswered ? `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}.` : 'You have answered every question.'}
          {flagged > 0 && ` ${flagged} flagged to check.`}
        </Dialog>
      )}
    </div>
  )
}
