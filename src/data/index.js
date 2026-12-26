// The only file that knows where data comes from. Screens call these async
// functions, so connecting the database means changing this file, not them.
// Correct answers are never part of a session: they arrive with the result.
import { content, findQuestion } from './content'
import { PRACTICE_SIZE, QUESTIONS_PER_SUBJECT, SECONDS_PER_QUESTION, MARKS_PER_SUBJECT } from './examRules'
import { load, save, remove } from '../lib/storage'

const HISTORY = 'jamb_history'
const SESSION = 'jamb_session'
const HISTORY_LIMIT = 30
const BOOKMARKS = 'jamb_bookmarks'
const DAILY = 'jamb_daily'
const DAILY_SIZE = 20
const WEEKLY = 'jamb_weekly'

// A week is named by the date of its Monday.
export const weekKey = (date = new Date()) =>
  dayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7)))

export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Shuffled option order travels with the question so grading can map it back.
const toPaperQuestion = ({ id, subject, topic, text, options }) => {
  const order = shuffle(options.map((_, i) => i))
  return { id, subject, topic, text, options: order.map((i) => options[i]), order }
}

// Takes up to `size` questions in the given order, keeping the questions of one
// reading passage together and in their written order.
function takePaper(ordered, size) {
  const blocks = new Map()
  for (const q of ordered) {
    const key = q.passageId ?? q
    if (!blocks.has(key)) blocks.set(key, [])
    blocks.get(key).push(q)
  }
  const position = new Map(content().questions.map((q, i) => [q.id, i]))
  const picked = []
  const skipped = []
  for (const block of blocks.values()) {
    block.sort((a, b) => position.get(a.id) - position.get(b.id))
    if (picked.length + block.length <= size) picked.push(...block)
    else skipped.push(block)
  }
  for (const block of skipped) picked.push(...block.slice(0, size - picked.length))
  return picked
}

const sizeOf = (subject) => QUESTIONS_PER_SUBJECT[subject] ?? QUESTIONS_PER_SUBJECT.default

export async function getSubjects() {
  return content().subjects.map((name) => {
    const own = content().questions.filter((q) => q.subject === name)
    return { name, count: own.length, topics: [...new Set(own.map((q) => q.topic))] }
  })
}

export async function getAllQuestions() {
  return content().questions
}

export async function createSession({ type, subjects = [], topic }) {
  const all = content().questions
  const of = (s) => all.filter((q) => q.subject === s)
  let picked
  if (type === 'mock') {
    picked = subjects.flatMap((s) => takePaper(shuffle(of(s)), sizeOf(s)))
  } else if (type === 'weekly') {
    picked = subjects.flatMap((s) => takePaper(seededOrder(weekKey(), of(s)), sizeOf(s)))
  } else if (type === 'daily') {
    picked = dailyPick(subjects)
  } else if (type === 'saved' || type === 'missed') {
    const ids = new Set(type === 'saved' ? getBookmarks() : getMissedIds())
    picked = takePaper(shuffle(all.filter((q) => ids.has(q.id))), PRACTICE_SIZE)
  } else {
    picked = takePaper(shuffle(all.filter((q) => subjects.includes(q.subject) && (!topic || q.topic === topic))), PRACTICE_SIZE)
  }
  if (picked.length === 0) throw new Error('There are no questions for this yet.')
  const now = Date.now()
  const session = {
    id: String(now),
    type,
    topic: topic ?? null,
    day: dayKey(),
    week: weekKey(),
    questions: picked.map(toPaperQuestion),
    answers: {},
    times: {},
    current: 0,
    endsAt: type === 'mock' || type === 'weekly' ? now + picked.length * SECONDS_PER_QUESTION * 1000 : null,
  }
  saveSession(session)
  return session
}

export const getSession = () => load(SESSION, null)
export const toggleFlag = (flags = {}, id) => {
  const next = { ...flags }
  if (next[id]) delete next[id]
  else next[id] = true
  return next
}
export const saveSession = (session) => save(SESSION, session)
export const getHistory = () => load(HISTORY, [])
export const getResult = (id) => getHistory().find((r) => r.id === id) ?? null

export async function submitSession(session) {
  // A question removed or reshaped by an update since the paper was set is not marked.
  const markable = session.questions.filter((p) => findQuestion(p.id)?.options.length === p.options.length)
  if (!markable.length) {
    remove(SESSION)
    throw new Error('These questions have changed. Start a new paper.')
  }
  const items = markable.map((p) => {
    const q = findQuestion(p.id)
    const correctIndex = p.order.indexOf(q.answer)
    const selected = session.answers[p.id] ?? null
    return {
      id: p.id, subject: p.subject, topic: p.topic, text: p.text, options: p.options,
      selected, correctIndex, correct: selected === correctIndex,
      explanation: q.explanation, ms: session.times[p.id] ?? 0,
    }
  })

  const subjects = [...new Set(items.map((i) => i.subject))].map((name) => {
    const own = items.filter((i) => i.subject === name)
    const correct = own.filter((i) => i.correct).length
    return {
      name, correct, total: own.length,
      score: Math.round((correct / own.length) * MARKS_PER_SUBJECT),
      ms: own.reduce((sum, i) => sum + i.ms, 0),
    }
  })

  const result = { id: session.id, type: session.type, topic: session.topic, finishedAt: Date.now(), items, subjects }
  save(HISTORY, [result, ...getHistory()].slice(0, HISTORY_LIMIT))
  if (session.type === 'daily') save(DAILY, { ...load(DAILY, {}), [session.day]: result.id })
  if (session.type === 'weekly') save(WEEKLY, { ...load(WEEKLY, {}), [session.week]: result.id })
  remove(SESSION)
  return result
}

// A question stays "missed" until the latest attempt at it is correct.
export function getMissedIds() {
  const latest = new Map()
  for (const result of getHistory()) {
    for (const item of result.items) if (!latest.has(item.id)) latest.set(item.id, item.correct)
  }
  return [...latest].filter(([, correct]) => !correct).map(([id]) => id)
}

export function getProgress() {
  const subjects = {}
  let attempted = 0
  let correct = 0
  for (const item of getHistory().flatMap((r) => r.items)) {
    if (item.selected === null) continue
    const s = (subjects[item.subject] ??= { ms: 0, total: 0, topics: {} })
    const t = (s.topics[item.topic] ??= { correct: 0, total: 0 })
    s.total += 1
    s.ms += item.ms
    t.total += 1
    attempted += 1
    if (item.correct) {
      t.correct += 1
      correct += 1
    }
  }
  const topics = Object.entries(subjects).flatMap(([subject, s]) =>
    Object.entries(s.topics).map(([topic, t]) => ({ subject, topic, pct: Math.round((t.correct / t.total) * 100) })))
  const weakest = topics.filter((t) => t.pct < 70).sort((a, b) => a.pct - b.pct)[0] ?? null
  return { subjects, attempted, accuracy: attempted ? Math.round((correct / attempted) * 100) : 0, weakest }
}

// Same order for everyone with the same key (a day or a week): sort by a hash.
function seededOrder(key, list) {
  const rank = (q) => [...`${key}:${q.id}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)
  return [...list].sort((a, b) => rank(a) - rank(b))
}

function dailyPick(subjects) {
  return takePaper(seededOrder(dayKey(), content().questions.filter((q) => subjects.includes(q.subject))), DAILY_SIZE)
}

export const getWeeklyResultId = () => load(WEEKLY, {})[weekKey()] ?? null

export function getDaily() {
  const done = load(DAILY, {})
  const cursor = new Date()
  // Today not done yet does not break the streak until the day ends.
  if (!done[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (done[dayKey(cursor)]) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return { todayId: done[dayKey()] ?? null, streak }
}

export const getBookmarks = () => load(BOOKMARKS, [])

export function toggleBookmark(id) {
  const ids = getBookmarks()
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
  save(BOOKMARKS, next)
  return next
}

// Up to three things to do today, each marked done from today's results.
export function getPlan(subjects) {
  const today = getHistory().filter((r) => dayKey(new Date(r.finishedAt)) === dayKey())
  const { weakest, subjects: seen } = getProgress()
  const daily = getDaily()
  const plan = [{
    key: 'daily', title: 'Daily challenge', detail: daily.streak ? `${daily.streak}-day streak` : 'Start a streak',
    done: Boolean(daily.todayId), options: { type: 'daily', subjects },
  }]

  const fresh = content().questions.find((q) => subjects.includes(q.subject) && !seen[q.subject]?.topics[q.topic])
  const studiedToday = today.find((r) => r.type === 'practice' && r.topic)
  const focus = studiedToday
    ? { subject: studiedToday.items[0].subject, topic: studiedToday.topic }
    : weakest && subjects.includes(weakest.subject) ? weakest : fresh
  if (focus) {
    plan.push({
      key: 'topic', title: `${focus.subject}: ${focus.topic}`,
      detail: focus.pct === undefined ? 'Practise this topic' : `You are at ${focus.pct}% here`,
      done: Boolean(studiedToday), options: { type: 'practice', subjects: [focus.subject], topic: focus.topic },
    })
  }

  const missed = getMissedIds().length
  const reviewed = today.some((r) => r.type === 'missed')
  if (missed || reviewed) {
    plan.push({
      key: 'missed', title: 'Retry missed questions', detail: `${missed} waiting`,
      done: reviewed, options: { type: 'missed' },
    })
  }
  return plan
}
