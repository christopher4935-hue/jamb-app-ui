// Shows question text with equations, pictures and shared reading passages.
import { useEffect, useState } from 'react'
import { findPassage, findQuestion } from '../data/content'

// $...$ is an equation. \$ is a plain dollar sign, and "$5 and $10" stays text.
const MATH = /\\\$|\$([^\s$](?:(?:\\.|[^$\\])*?[^\s$\\])?)\$(?!\d)/g

function split(text) {
  const parts = []
  let last = 0
  let plain = ''
  for (const match of String(text).matchAll(MATH)) {
    plain += text.slice(last, match.index)
    last = match.index + match[0].length
    if (match[1] === undefined) plain += '$'
    else {
      parts.push(plain, { tex: match[1] })
      plain = ''
    }
  }
  parts.push(plain + String(text).slice(last))
  return parts
}

// The equation engine is only loaded when a question needs it.
let engine = null
const loadEngine = () => import('../lib/math').then((m) => (engine = m.render))

export function Rich({ text }) {
  const parts = split(text)
  const [, setLoaded] = useState(false)
  const needed = parts.length > 1
  useEffect(() => {
    if (needed && !engine) loadEngine().then(() => setLoaded(true), () => {})
  }, [needed])

  return parts.map((part, i) => {
    if (typeof part === 'string') return part
    return engine
      ? <span key={`${i}:${part.tex}`} dangerouslySetInnerHTML={{ __html: engine(part.tex) }} />
      : <span key={i}>{part.tex}</span>
  })
}

export function Picture({ id, src = findQuestion(id)?.image }) {
  if (!src) return null
  return <img src={src} alt="Diagram for this question" className="my-3 max-h-72 w-full rounded-lg bg-white object-contain" />
}

export function Passage({ id, open = false }) {
  const passage = findPassage(findQuestion(id)?.passageId)
  if (!passage) return null
  return (
    <details key={passage.id} open={open} className="my-2 rounded-xl border border-line px-3 py-2">
      <summary className="min-h-8 cursor-pointer text-sm font-bold">{passage.title || 'Read the passage'}</summary>
      <div className="max-h-72 overflow-y-auto whitespace-pre-line pb-1 pt-2 text-sm leading-relaxed">
        <Rich text={passage.text} />
      </div>
    </details>
  )
}
