import { content } from '../data/content'
import { Card } from './ui'

// Videos for weak topics. Shows nothing when no video has been added for them.
export default function VideoSuggestions({ topics }) {
  const found = content().videos.filter((v) => topics.some((t) => t.subject === v.subject && t.topic === v.topic))
  if (!found.length) return null
  return (
    <Card>
      <h2 className="text-sm font-bold">Watch before you try again</h2>
      <p className="text-xs text-muted">Videos need data.</p>
      {found.map((v) => (
        <a key={v.url + v.topic} href={v.url} target="_blank" rel="noreferrer" className="mt-2 block text-sm">
          <span className="font-bold text-brand">{v.title}</span>
          <span className="block text-xs text-muted">{v.subject}: {v.topic}{v.channel ? `, ${v.channel}` : ''}</span>
        </a>
      ))}
    </Card>
  )
}
