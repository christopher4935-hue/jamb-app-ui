import { useState } from 'react'
import { packProblems } from '../data/validate'
import { Rich } from '../components/Content'
import { Button, Card } from '../components/ui'

export const FIELD = 'w-full min-w-0 rounded-lg border border-line bg-card px-3 py-2 text-sm'
export const newId = () => Date.now()

const Label = ({ text, children }) => <label className="block text-sm font-semibold">{text}{children}</label>

const Actions = ({ problems, onSave, onClose }) => (
  <>
    {problems.length > 0 && <p className="text-xs text-muted">Still needed: {problems.join('; ')}</p>}
    <div className="flex gap-2">
      <Button disabled={problems.length > 0} onClick={onSave}>Save to draft</Button>
      <Button variant="outline" onClick={onClose}>Close</Button>
    </div>
  </>
)

// Phone photos are far too big to send to every student, so shrink them.
async function shrink(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}

export function QuestionForm({ question, pack, onSave, onClose }) {
  const [form, setForm] = useState(() => ({ ...question, options: [0, 1, 2, 3].map((i) => question.options[i] ?? '') }))
  const [imageError, setImageError] = useState('')
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  // Empty optional fields are left out of the file.
  const clean = Object.fromEntries(Object.entries({
    ...form,
    topic: form.topic.trim(),
    text: form.text.trim(),
    options: form.options.map((o) => o.trim()),
    year: String(form.year ?? '').trim(),
  }).filter(([key, value]) => !(['year', 'image', 'passageId'].includes(key) && !value)))
  const problems = packProblems({ ...pack, questions: [{ id: 'new', ...clean }], videos: [] })
    .map((p) => p.slice(p.indexOf('): ') + 3))
  if (form.options.some((o) => !o.trim()) && !problems.includes('needs 2 to 4 options')) problems.push('all four options')

  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setImageError('')
    try {
      set('image', await shrink(file))
    } catch {
      setImageError('That picture could not be read. Use a JPG or PNG.')
    }
  }

  return (
    <Card className="space-y-3">
      <Label text="Subject">
        <select className={FIELD} value={form.subject} onChange={(e) => set('subject', e.target.value)}>
          {pack.subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Label>
      <Label text="Topic">
        <input className={FIELD} list="topics" value={form.topic} onChange={(e) => set('topic', e.target.value)} />
        <datalist id="topics">
          {[...new Set(pack.questions.filter((q) => q.subject === form.subject).map((q) => q.topic))].map((t) => <option key={t} value={t} />)}
        </datalist>
      </Label>
      <Label text="Year (optional)">
        <input className={FIELD} inputMode="numeric" value={form.year ?? ''} onChange={(e) => set('year', e.target.value)} />
      </Label>
      <Label text="Reading passage (optional)">
        <select className={FIELD} value={form.passageId ?? ''} onChange={(e) => set('passageId', e.target.value)}>
          <option value="">None</option>
          {pack.passages.map((p) => <option key={p.id} value={p.id}>{p.title || p.text.slice(0, 40)}</option>)}
        </select>
      </Label>
      <p className="text-xs text-muted">Equations go between dollar signs: $x^2 + 1$. Chemistry: {'$\\ce{H2SO4}$'}.</p>
      <Label text="Question">
        <textarea className={FIELD} rows={3} value={form.text} onChange={(e) => set('text', e.target.value)} />
      </Label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Options (mark the correct one)</legend>
        {form.options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <input type="radio" name="answer" aria-label={`Option ${i + 1} is correct`} checked={form.answer === i} onChange={() => set('answer', i)} />
            <input className={FIELD} aria-label={`Option ${i + 1}`} value={opt} onChange={(e) => set('options', form.options.map((o, j) => (j === i ? e.target.value : o)))} />
          </div>
        ))}
      </fieldset>
      <Label text="Explanation">
        <textarea className={FIELD} rows={3} value={form.explanation ?? ''} onChange={(e) => set('explanation', e.target.value)} />
      </Label>
      <Label text="Picture or diagram (optional)">
        <input type="file" accept="image/*" onChange={pick} className="block w-full text-sm font-normal" />
      </Label>
      {imageError && <p className="text-xs text-bad">{imageError}</p>}
      {form.image && (
        <>
          <img src={form.image} alt="Chosen diagram" className="max-h-48 rounded-lg bg-white" />
          <Button variant="outline" onClick={() => set('image', '')}>Remove picture</Button>
        </>
      )}
      {form.text && (
        <div className="space-y-1.5 rounded-xl border border-line p-3 text-sm">
          <p className="text-xs text-muted">How students see it</p>
          <p className="font-bold"><Rich text={form.text} /></p>
          {form.options.map((o, i) => o && <p key={i}>{'ABCD'[i]}. <Rich text={o} /></p>)}
        </div>
      )}
      <Actions problems={problems} onClose={onClose} onSave={() => onSave({ ...clean, id: clean.id ?? newId() })} />
    </Card>
  )
}

export function PassageForm({ passage, onSave, onClose }) {
  const [form, setForm] = useState(passage)
  return (
    <Card className="space-y-3">
      <Label text="Title">
        <input className={FIELD} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Label>
      <Label text="Passage">
        <textarea className={FIELD} rows={10} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
      </Label>
      <Actions problems={form.text.trim() ? [] : ['the passage']} onClose={onClose}
        onSave={() => onSave({ ...form, id: form.id ?? `p-${newId()}` })} />
    </Card>
  )
}

export function VideoForm({ video, pack, onSave, onClose }) {
  const [form, setForm] = useState(video)
  const topics = [...new Set(pack.questions.filter((q) => q.subject === form.subject).map((q) => q.topic))]
  const clean = { ...form, title: form.title.trim(), channel: form.channel.trim(), url: form.url.trim() }
  const problems = []
  if (!topics.includes(form.topic)) problems.push('a topic')
  if (!clean.title) problems.push('a title')
  if (!/^https?:\/\/\S+$/i.test(clean.url)) problems.push('a link starting with https://')

  return (
    <Card className="space-y-3">
      <Label text="Subject">
        <select className={FIELD} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value, topic: '' })}>
          {pack.subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Label>
      <Label text="Topic">
        <select className={FIELD} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
          <option value="">Choose a topic</option>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Label>
      {[['title', 'Title'], ['channel', 'Teacher or channel'], ['url', 'Video link']].map(([key, label]) => (
        <Label key={key} text={label}>
          <input className={FIELD} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </Label>
      ))}
      <Actions problems={problems} onClose={onClose} onSave={() => onSave({ ...clean, id: clean.id ?? `v-${newId()}` })} />
    </Card>
  )
}
