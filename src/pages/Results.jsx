import { useState } from 'react'
import { getResult } from '../data'
import { useStartSession } from '../lib/useStartSession'
import { duration, TYPE_LABEL } from '../lib/format'
import { Passage, Picture, Rich } from '../components/Content'
import { ReportLink, ShareButton } from '../components/WhatsApp'
import VideoSuggestions from '../components/VideoSuggestions'
import ResultPicture from '../components/ResultPicture'
import BookmarkButton from '../components/BookmarkButton'
import { Card, PageTitle } from '../components/ui'
import { Empty } from '../components/States'

export default function Results({ id }) {
  const result = getResult(id)
  const [mistakesOnly, setMistakesOnly] = useState(false)
  const [start, feedback] = useStartSession()
  if (!result) return <Empty>That result was not found.</Empty>

  const { items, subjects, type } = result
  const correct = items.filter((i) => i.correct).length
  const total = subjects.reduce((sum, s) => sum + s.score, 0)
  const missedTopics = [...new Map(items.filter((i) => !i.correct).map((i) => [`${i.subject}: ${i.topic}`, i]))]
  const score = type === 'mock' || type === 'weekly' ? `${total}/${subjects.length * 100}` : `${correct}/${items.length}`
  const weakTopics = [...new Map(items.map((i) => [`${i.subject}|${i.topic}`, i])).values()].filter((t) => {
    const own = items.filter((i) => i.subject === t.subject && i.topic === t.topic)
    return own.filter((i) => i.correct).length / own.length < 0.5
  })
  const shown = mistakesOnly ? items.filter((i) => !i.correct) : items

  return (
    <>
      <PageTitle back="/progress">{TYPE_LABEL[type]} result</PageTitle>
      <Card className="text-center">
        <p className="text-4xl font-black tabular-nums text-brand">
          {score}
        </p>
        <p className="text-sm text-muted">
          {correct} of {items.length} correct in {duration(subjects.reduce((sum, s) => sum + s.ms, 0))}
        </p>
        <ShareButton message={`I scored ${score} in a ${TYPE_LABEL[type].toLowerCase()} on JAMB Prep. Can you beat it?`} />
        <ResultPicture score={score} title={TYPE_LABEL[type]} subjects={subjects} finishedAt={result.finishedAt} />
      </Card>

      <Card className="space-y-3">
        {subjects.map((s) => (
          <div key={s.name} className="flex justify-between gap-3 text-sm">
            <span className="font-bold">{s.name}</span>
            <span className="text-right text-muted">{s.correct}/{s.total} correct, {duration(s.ms)}</span>
          </div>
        ))}
      </Card>

      {missedTopics.length > 0 && (
        <Card>
          <h2 className="text-sm font-bold">Practise what you missed</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {missedTopics.map(([label, i]) => (
              <button key={label} type="button" className="min-h-9 rounded-full border border-line px-3 text-xs font-semibold"
                onClick={() => start({ type: 'practice', subjects: [i.subject], topic: i.topic })}>
                {label}
              </button>
            ))}
          </div>
        </Card>
      )}
      {feedback}
      <VideoSuggestions topics={weakTopics} />

      <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={mistakesOnly} onChange={(e) => setMistakesOnly(e.target.checked)} />
        Show only questions I missed
      </label>

      {shown.map((q) => (
        <Card key={q.id}>
          <p className="flex items-center justify-between gap-2 text-xs font-semibold text-muted">
            <span>{items.indexOf(q) + 1}. {q.subject}: {q.topic}</span>
            <span className="flex shrink-0 items-center">{duration(q.ms)} <BookmarkButton id={q.id} /></span>
          </p>
          <Passage id={q.id} />
          <p className="my-2 text-sm font-bold"><Rich text={q.text} /></p>
          <Picture id={q.id} />
          {q.options.map((opt, i) => (
            <p key={i} className={`mb-1 rounded-lg border px-2 py-1.5 text-sm ${i === q.correctIndex ? 'border-good' : i === q.selected ? 'border-bad' : 'border-line'}`}>
              <Rich text={opt} />
              {i === q.correctIndex && <span className="ml-2 text-xs font-bold text-good">Correct answer</span>}
              {i === q.selected && i !== q.correctIndex && <span className="ml-2 text-xs font-bold text-bad">Your answer</span>}
            </p>
          ))}
          {q.selected === null && <p className="text-xs font-bold text-bad">Not answered</p>}
          {q.explanation && <p className="mt-2 text-xs text-muted"><Rich text={q.explanation} /></p>}
          <ReportLink question={q} />
        </Card>
      ))}
    </>
  )
}
