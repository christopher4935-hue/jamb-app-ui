import { useState } from 'react'
import { content } from '../data/content'
import { toWhatsApp, whatsAppLink } from './WhatsApp'
import { Card } from './ui'

const KINDS = ['Something is not working', 'A suggestion', 'A question']

export default function FeedbackCard() {
  const [kind, setKind] = useState(KINDS[0])
  const [text, setText] = useState('')
  const number = toWhatsApp(content().settings?.reportNumber ?? '')
  const message = `JAMB Prep feedback\n${kind}: ${text.trim()}`

  return (
    <Card className="space-y-2">
      <p className="text-sm font-bold">Feedback and problems</p>
      {!number ? <p className="text-xs text-muted">Feedback is not set up yet.</p> : (
        <>
          <select className="min-h-11 w-full rounded-lg border border-line bg-card px-3 text-sm" aria-label="Kind of feedback" value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
          <textarea className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm" rows={3} maxLength={800} placeholder="Tell us what happened" aria-label="Your feedback" value={text} onChange={(e) => setText(e.target.value)} />
          {text.trim()
            ? <a href={whatsAppLink(number, message)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-bold text-on-brand">Send on WhatsApp</a>
            : <p className="text-xs text-muted">Write your message, then send it on WhatsApp.</p>}
        </>
      )}
    </Card>
  )
}
