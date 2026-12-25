import { getSubjects } from '../data'
import { useAsync } from '../lib/useAsync'
import { useStartSession } from '../lib/useStartSession'
import { Card, LinkCard, PageTitle } from '../components/ui'
import { ErrorState, Loading } from '../components/States'

export default function Practice({ subjects }) {
  const { loading, data, error, retry } = useAsync(getSubjects)
  const [start, feedback] = useStartSession()
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />

  return (
    <>
      <PageTitle>Practice</PageTitle>
      <p className="text-sm text-muted">No time limit. Pick a subject or one topic.</p>
      <div className="grid grid-cols-2 gap-3">
        <LinkCard to="/questions" title="Past questions" detail="Search and study" />
        <LinkCard to="/saved" title="Saved" detail="Your bookmarks" />
      </div>
      {feedback}
      {data.filter((s) => subjects.includes(s.name)).map((s) => (
        <Card key={s.name}>
          <button type="button" className="flex min-h-10 w-full items-center justify-between font-bold" onClick={() => start({ type: 'practice', subjects: [s.name] })}>
            {s.name} <span className="text-sm text-brand">All topics</span>
          </button>
          <div className="mt-2 flex flex-wrap gap-2">
            {s.topics.map((topic) => (
              <button key={topic} type="button" className="min-h-9 rounded-full border border-line px-3 text-xs font-semibold" onClick={() => start({ type: 'practice', subjects: [s.name], topic })}>
                {topic}
              </button>
            ))}
          </div>
        </Card>
      ))}
    </>
  )
}
