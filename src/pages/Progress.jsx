import { getHistory, getProgress } from '../data'
import VideoSuggestions from '../components/VideoSuggestions'
import { href } from '../lib/router'
import { duration, TYPE_LABEL } from '../lib/format'
import { Bar, Card, LinkCard, PageTitle } from '../components/ui'
import { Empty } from '../components/States'

export default function Progress() {
  const { subjects } = getProgress()
  const history = getHistory()
  const recent = history.slice(0, 10).reverse().map((r) => ({
    id: r.id, pct: Math.round((r.items.filter((i) => i.correct).length / r.items.length) * 100),
  }))
  const topics = Object.entries(subjects).flatMap(([subject, s]) =>
    Object.entries(s.topics).map(([topic, t]) => ({ subject, topic, label: `${subject}: ${topic}`, pct: Math.round((t.correct / t.total) * 100) })))
  const strong = topics.filter((t) => t.pct >= 70).sort((a, b) => b.pct - a.pct).slice(0, 3)
  const weak = topics.filter((t) => t.pct < 50).sort((a, b) => a.pct - b.pct).slice(0, 3)

  return (
    <>
      <PageTitle>Progress</PageTitle>
      {history.length === 0 && <Empty>Finish a practice session or exam and your progress shows here.</Empty>}

      {recent.length > 1 && (
        <Card>
          <h2 className="font-bold">Your last {recent.length} scores</h2>
          <div className="mt-3 flex items-end gap-1.5">
            {recent.map((r) => (
              <a key={r.id} href={href(`/results/${r.id}`)} className="flex min-w-0 flex-1 flex-col items-center gap-1" aria-label={`${r.pct}% result`}>
                <span className="text-[10px] font-bold">{r.pct}%</span>
                <span className="flex h-20 w-full items-end rounded bg-line">
                  <span className="w-full rounded bg-brand" style={{ height: `${r.pct}%` }} />
                </span>
              </a>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">Oldest on the left</p>
        </Card>
      )}

      {[['Strong topics', strong, 'text-good'], ['Topics to work on', weak, 'text-bad']].map(([title, list, tone]) =>
        list.length > 0 && (
          <Card key={title}>
            <h2 className="font-bold">{title}</h2>
            {list.map((t) => (
              <p key={t.label} className="mt-1 flex justify-between gap-3 text-sm">
                <span>{t.label}</span><span className={`font-bold ${tone}`}>{t.pct}%</span>
              </p>
            ))}
          </Card>
        ))}

      <VideoSuggestions topics={topics.filter((t) => t.pct < 50)} />

      {Object.entries(subjects).map(([name, s]) => (
        <Card key={name}>
          <div className="mb-3 flex justify-between gap-2">
            <h2 className="font-bold">{name}</h2>
            <span className="text-xs text-muted">{duration(s.ms)} spent, {duration(s.ms / s.total)} per question</span>
          </div>
          {Object.entries(s.topics).map(([topic, t]) => {
            const pct = Math.round((t.correct / t.total) * 100)
            return (
              <div key={topic} className="mb-3 last:mb-0">
                <div className="mb-1 flex justify-between text-xs"><span>{topic}</span><span className="font-bold">{pct}%</span></div>
                <Bar pct={pct} />
              </div>
            )
          })}
        </Card>
      ))}

      {history.length > 0 && <h2 className="font-bold">Past results</h2>}
      {history.map((r) => (
        <LinkCard key={r.id} to={`/results/${r.id}`} title={`${TYPE_LABEL[r.type]}: ${r.items.filter((i) => i.correct).length}/${r.items.length} correct`}
          detail={new Date(r.finishedAt).toLocaleString()} />
      ))}
    </>
  )
}
