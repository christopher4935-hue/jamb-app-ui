import { Check, Circle } from 'lucide-react'
import { getDaily, getHistory, getMissedIds, getPlan, getProgress, getSession, dayKey, getWeeklyResultId, weekKey } from '../data'
import { navigate } from '../lib/router'
import TargetCard from '../components/TargetCard'
import { useStartSession } from '../lib/useStartSession'
import { Button, Card, LinkCard } from '../components/ui'

const Stat = ({ label, value }) => (
  <Card>
    <p className="text-xs text-muted">{label}</p>
    <p className="text-2xl font-black tabular-nums">{value}</p>
  </Card>
)

export default function Home({ subjects }) {
  const [start, feedback] = useStartSession()
  const session = getSession()
  const { attempted, accuracy } = getProgress()
  const missed = getMissedIds().length
  const plan = getPlan(subjects)

  const weeklyId = getWeeklyResultId()
  const openWeekly = () => {
    if (weeklyId) return navigate(`/results/${weeklyId}`)
    if (session?.type === 'weekly' && session.week === weekKey()) return navigate('/exam')
    return start({ type: 'weekly', subjects })
  }

  const open = (item) => {
    if (item.key === 'daily') {
      if (item.done) return navigate(`/results/${getDaily().todayId}`)
      if (session?.type === 'daily' && session.day === dayKey()) return navigate('/exam')
    }
    return start(item.options)
  }

  return (
    <>
      {session && <LinkCard to="/exam" title="Continue where you stopped" detail={`${Object.keys(session.answers).length} of ${session.questions.length} answered`} className="!border-accent" />}

      <Card className="!border-brand">
        <p className="text-xs font-bold tracking-wide text-accent">JAMB 2027</p>
        <h1 className="mt-1 text-xl font-black">Take a mock exam</h1>
        <p className="mt-1 text-sm text-muted">{subjects.join(', ')}</p>
        <Button className="mt-3 w-full" onClick={() => start({ type: 'mock', subjects })}>Start exam</Button>
      </Card>
      {feedback}
      <button type="button" className="block w-full text-left" onClick={openWeekly}>
        <Card>
          <p className="font-bold">Weekly mock</p>
          <p className="text-xs text-muted">{weeklyId ? 'Done this week. Tap to see your result.' : 'One timed paper each week.'}</p>
        </Card>
      </button>

      <Card>
        <h2 className="font-black">Today’s plan</h2>
        <p className="text-xs text-muted">{plan.filter((i) => i.done).length} of {plan.length} done</p>
        {plan.map((item) => (
          <button key={item.key} type="button" onClick={() => open(item)} className="mt-2 flex min-h-12 w-full items-center gap-3 rounded-xl border border-line px-3 py-2 text-left">
            {item.done ? <Check size={20} className="shrink-0 text-good" aria-label="Done" /> : <Circle size={20} className="shrink-0 text-muted" aria-label="Not done" />}
            <span>
              <span className="block text-sm font-bold">{item.title}</span>
              <span className="block text-xs text-muted">{item.detail}</span>
            </span>
          </button>
        ))}
      </Card>

      <TargetCard />

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Questions answered" value={attempted} />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Sessions finished" value={getHistory().length} />
        <Stat label="Missed questions" value={missed} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <LinkCard to="/leaderboard" title="Leaderboard" />
        <LinkCard to="/school" title="My school" />
        <LinkCard to="/calculator" title="Aggregate calculator" className="col-span-2" />
      </div>
      {missed > 0 && <Button variant="outline" className="w-full" onClick={() => start({ type: 'missed' })}>Retry missed questions</Button>}
    </>
  )
}
