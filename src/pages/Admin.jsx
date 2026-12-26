import { useState } from 'react'
import { ADMIN_ONLY } from '../appConfig'
import { packProblems } from '../data/validate'
import { href } from '../lib/router'
import { changes, useDraft } from './useDraft'
import { FIELD, PassageForm, QuestionForm, VideoForm } from './AdminForms'
import BulkUpload from './BulkUpload'
import { Button, Card, Dialog } from '../components/ui'
import { Empty, ErrorState, Loading } from '../components/States'

// Anyone can open this page, but it cannot change the app by itself: publishing
// needs the exported file to be pushed with your own GitHub login.
const TABS = [['', 'Publish'], ['questions', 'Questions'], ['passages', 'Passages'], ['videos', 'Videos'], ['upload', 'Upload'], ['users', 'Users']]
const PAGE = 30

export default function Admin({ tab = '' }) {
  const draft = useDraft()
  const Screen = { questions: Questions, passages: Passages, videos: Videos, upload: Upload, users: Users }[tab] ?? Publish
  return (
    <div className="mx-auto min-h-screen max-w-4xl space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black">Admin panel</h1>
        {!ADMIN_ONLY && <a href={href('/')} className="text-sm font-semibold text-brand">Back to app</a>}
      </div>
      <nav className="flex flex-wrap gap-2">
        {TABS.map(([key, label]) => (
          <a key={label} href={href(key ? `/admin/${key}` : '/admin')}
            className={`rounded-full px-4 py-2 text-sm font-bold ${tab === key ? 'bg-brand text-on-brand' : 'border border-line'}`}>
            {label}
          </a>
        ))}
      </nav>
      {draft.stale && <p role="alert" className="rounded-xl border border-bad p-3 text-sm">The published questions changed after you started this draft. Exporting it would undo those changes. Discard the draft on the Publish tab to start from the newest.</p>}
      {draft.unsafe && <p role="alert" className="rounded-xl border border-bad p-3 text-sm">This browser is not keeping your draft. Export before you close the page.</p>}
      {draft.loading ? <Loading />
        : draft.failed ? <ErrorState message="Could not load the published questions." onRetry={draft.retry} />
          : <Screen key={tab} draft={draft} />}
    </div>
  )
}

function Publish({ draft }) {
  const { pack, published, change, discard } = draft
  const [confirming, setConfirming] = useState(false)
  const diff = changes(pack, published)
  const problems = packProblems(pack)
  const bytes = new Blob([JSON.stringify(pack)]).size

  const download = () => {
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(pack, null, 1)}\n`], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'pack.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['Questions', pack.questions.length], ['Passages', pack.passages.length], ['Videos', pack.videos.length], ['Download size', `${Math.ceil(bytes / 1024)} KB`]].map(([label, value]) => (
          <Card key={label}>
            <p className="text-xs text-muted">{label}</p>
            <p className="text-2xl font-black">{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <label className="block text-sm font-bold">WhatsApp number for reports
          <input className={FIELD} inputMode="tel" placeholder="080..." value={pack.settings.reportNumber ?? ''}
            onChange={(e) => change((p) => ({ settings: { ...p.settings, reportNumber: e.target.value } }))} />
        </label>
        <p className="mt-1 text-xs text-muted">Students will see this number. Leave it empty to hide the report button.</p>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-black">Publish</h2>
        <p role="status" className="text-sm">
          {!diff ? 'Could not reach the published file, so changes cannot be counted.'
            : diff.any ? `Not published yet: ${diff.added} added, ${diff.edited} edited, ${diff.removed} removed${diff.other.length ? `, ${diff.other.join(' and ')} changed` : ''}.`
              : 'Your draft matches what students have.'}
        </p>
        {problems.map((p) => <p key={p} className="text-sm text-bad">{p}</p>)}
        <Button disabled={problems.length > 0} onClick={download}>Export update file</Button>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Export the file. It downloads as pack.json.</li>
          <li>Put it in your project at public/content/pack.json, replacing the old one.</li>
          <li>Commit and push. When the site has rebuilt, students get it the next time they are online.</li>
        </ol>
        {diff?.any && <Button variant="outline" onClick={() => setConfirming(true)}>Discard draft</Button>}
      </Card>
      {confirming && (
        <Dialog title="Discard your draft?" confirm="Discard" onCancel={() => setConfirming(false)}
          onConfirm={() => { setConfirming(false); discard() }}>
          Changes you have not published will be lost.
        </Dialog>
      )}
    </>
  )
}

// One list with add, edit and remove, shared by the three kinds of content.
function Manage({ draft, field, items, blank, Form, label, describe, locked, search }) {
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [limit, setLimit] = useState(PAGE)

  const save = (item) => {
    draft.change((p) => ({
      [field]: p[field].some((x) => x.id === item.id) ? p[field].map((x) => (x.id === item.id ? item : x)) : [...p[field], item],
    }))
    setEditing(null)
  }
  if (editing) return <Form {...{ [label]: editing }} pack={draft.pack} onSave={save} onClose={() => setEditing(null)} />

  return (
    <>
      {search}
      <Button onClick={() => setEditing(blank)}>Add {label}</Button>
      <p className="text-xs text-muted">{items.length} {label}{items.length === 1 ? '' : 's'}</p>
      {items.slice(0, limit).map((item) => (
        <Card key={item.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0 break-words">{describe(item)}</div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={() => setEditing(item)}>Edit</Button>
            <Button variant="outline" disabled={Boolean(locked?.(item))} title={locked?.(item) ?? ''} onClick={() => setRemoving(item)}>Remove</Button>
          </div>
        </Card>
      ))}
      {items.length > limit && <Button variant="outline" onClick={() => setLimit(limit + PAGE)}>Show more</Button>}
      {removing && (
        <Dialog title={`Remove this ${label}?`} confirm="Remove" onCancel={() => setRemoving(null)}
          onConfirm={() => {
            draft.change((p) => ({ [field]: p[field].filter((x) => x.id !== removing.id) }))
            setRemoving(null)
          }}>
          Students lose it after you next publish.
        </Dialog>
      )}
    </>
  )
}

function Questions({ draft }) {
  const [term, setTerm] = useState('')
  const [subject, setSubject] = useState('')
  const { pack } = draft
  const items = pack.questions
    .filter((q) => (!subject || q.subject === subject) && q.text.toLowerCase().includes(term.toLowerCase()))
    .slice().reverse()
  return (
    <Manage draft={draft} field="questions" items={items} label="question" Form={QuestionForm}
      blank={{ subject: subject || pack.subjects[0], topic: '', text: '', options: [], answer: 0, explanation: '' }}
      search={(
        <div className="flex flex-col gap-2 sm:flex-row">
          <input className={FIELD} placeholder="Search questions" aria-label="Search questions" value={term} onChange={(e) => setTerm(e.target.value)} />
          <select className={FIELD} aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {pack.subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      )}
      describe={(q) => (
        <>
          <p className="text-xs font-semibold text-muted">{q.subject}: {q.topic}{q.image ? ' (picture)' : ''}{q.passageId ? ' (passage)' : ''}</p>
          <p className="text-sm">{q.text}</p>
        </>
      )} />
  )
}

function Passages({ draft }) {
  const used = (p) => draft.pack.questions.filter((q) => q.passageId === p.id).length
  return (
    <Manage draft={draft} field="passages" items={draft.pack.passages} label="passage" Form={PassageForm}
      blank={{ title: '', text: '' }}
      locked={(p) => used(p) && 'Remove its questions first'}
      describe={(p) => (
        <>
          <p className="text-sm font-bold">{p.title || 'Untitled'}</p>
          <p className="text-xs text-muted">Used by {used(p)} question{used(p) === 1 ? '' : 's'}</p>
        </>
      )} />
  )
}

const Videos = ({ draft }) => (
  <Manage draft={draft} field="videos" items={draft.pack.videos} label="video" Form={VideoForm}
    blank={{ subject: draft.pack.subjects[0], topic: '', title: '', channel: '', url: '' }}
    describe={(v) => (
      <>
        <p className="text-xs font-semibold text-muted">{v.subject}: {v.topic}</p>
        <p className="text-sm font-bold">{v.title}</p>
        <p className="text-xs text-muted">{v.url}</p>
      </>
    )} />
)

const Upload = ({ draft }) => <BulkUpload pack={draft.pack} change={draft.change} />

const Users = () => <Empty>Students and payments appear here once the database and sign-up are built.</Empty>
