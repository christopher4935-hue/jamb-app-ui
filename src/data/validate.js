// Checks a question file. Used by the build, the download and the admin export,
// so a broken file is never published or installed.
const filled = (v) => typeof v === 'string' && v.trim() !== ''

export function packProblems(pack) {
  if (!pack || pack.format !== 1) return ['not a JAMB Prep question file']
  const { subjects, questions, passages, videos, settings } = pack
  if (![subjects, questions, passages, videos].every(Array.isArray)) return ['the file is incomplete']
  const problems = []
  if (!questions.length) problems.push('there are no questions')

  const passageIds = new Set()
  for (const p of passages) {
    if (!p.id || passageIds.has(p.id) || !filled(p.text)) problems.push(`passage "${p.title || p.id}" is empty or repeated`)
    passageIds.add(p.id)
  }

  const ids = new Set()
  questions.forEach((q, i) => {
    const bad = (why) => problems.push(`question ${i + 1} (${String(q.text).slice(0, 40)}): ${why}`)
    if (q.id === undefined || ids.has(q.id)) bad('missing or repeated id')
    ids.add(q.id)
    if (!subjects.includes(q.subject)) bad('unknown subject')
    if (!filled(q.topic) || !filled(q.text)) bad('topic and question are needed')
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4 || !q.options.every(filled)) bad('needs 2 to 4 options')
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) bad('no correct answer')
    if (q.image && !String(q.image).startsWith('data:image/')) bad('picture must be stored in the file')
    if (q.passageId && !passageIds.has(q.passageId)) bad('its passage is missing')
  })

  for (const v of videos) {
    if (!filled(v.title) || !filled(v.topic) || !/^https?:\/\//i.test(v.url)) problems.push(`video "${v.title || v.url}" needs a title, topic and web link`)
  }
  if (settings?.reportNumber && !/^\+?[\d\s-]{7,20}$/.test(settings.reportNumber)) problems.push('WhatsApp number is not valid')
  return problems
}
