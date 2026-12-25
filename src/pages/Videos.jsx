import { getSubjects } from '../data'
import { useAsync } from '../lib/useAsync'
import { Card, PageTitle } from '../components/ui'
import { ErrorState, Loading } from '../components/States'

// Lessons will come from the admin panel as { subject, topic, title, channel, url }.
const LESSONS = []

export default function Videos({ subjects }) {
  const { loading, data, error, retry } = useAsync(getSubjects)
  if (loading) return <Loading />
  if (error) return <ErrorState onRetry={retry} />
  return (
    <>
      <PageTitle>Video lessons</PageTitle>
      <p className="text-sm text-muted">Videos need data. Everything else works offline.</p>
      {data.filter((s) => subjects.includes(s.name)).map((s) => (
        <Card key={s.name}>
          <h2 className="font-bold">{s.name}</h2>
          {s.topics.map((topic) => {
            const lessons = LESSONS.filter((l) => l.subject === s.name && l.topic === topic)
            return (
              <div key={topic} className="mt-3 border-t border-line pt-2">
                <p className="text-sm font-semibold">{topic}</p>
                {lessons.length === 0 && <p className="text-xs text-muted">Lesson coming soon</p>}
                {lessons.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="block min-h-9 py-1 text-sm font-bold text-brand">
                    {l.title} ({l.channel})
                  </a>
                ))}
              </div>
            )
          })}
        </Card>
      ))}
    </>
  )
}
