// Reads CSV as saved by Excel or Google Sheets, including quoted commas and line breaks.
export function parseCsv(input) {
  const text = input.replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (c === '"' && cell === '') quoted = true
    else if (c === ',') {
      row.push(cell)
      cell = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      rows.push([...row, cell])
      row = []
      cell = ''
    } else cell += c
  }
  if (cell !== '' || row.length) rows.push([...row, cell])
  return rows
}

export const COLUMNS = ['subject', 'topic', 'year', 'question', 'option_a', 'option_b', 'option_c', 'option_d', 'answer', 'explanation']
const OPTIONAL = ['year', 'explanation']

// Row numbers match what the spreadsheet shows (row 1 is the header).
export function checkQuestions(rows, subjects, existing = []) {
  const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase())
  const absent = COLUMNS.filter((c) => !header.includes(c) && !OPTIONAL.includes(c))
  if (absent.length) return { fatal: `Missing columns: ${absent.join(', ')}`, valid: [], problems: [] }

  const seen = new Set(existing.map((q) => `${q.subject}|${q.text.trim().toLowerCase()}`))
  const valid = []
  const problems = []
  rows.slice(1).forEach((cells, index) => {
    if (cells.every((c) => !c.trim())) return
    const get = (name) => (cells[header.indexOf(name)] ?? '').trim()
    const issues = []
    const empty = COLUMNS.filter((c) => !OPTIONAL.includes(c) && !get(c))
    if (empty.length) issues.push(`empty: ${empty.join(', ')}`)
    const subject = subjects.find((s) => s.toLowerCase() === get('subject').toLowerCase())
    if (get('subject') && !subject) issues.push(`unknown subject "${get('subject')}"`)
    const answer = ['A', 'B', 'C', 'D'].indexOf(get('answer').toUpperCase())
    if (get('answer') && answer < 0) issues.push('answer must be A, B, C or D')
    const options = ['option_a', 'option_b', 'option_c', 'option_d'].map(get)
    if (options.every(Boolean) && new Set(options).size < 4) issues.push('two options are the same')
    if (get('year') && !/^(19|20)\d\d$/.test(get('year'))) issues.push('year must look like 2024')
    const key = `${subject}|${get('question').toLowerCase()}`
    if (get('question') && seen.has(key)) issues.push('this question is already there')

    if (issues.length) problems.push({ row: index + 2, issues })
    else {
      seen.add(key)
      valid.push({ subject, topic: get('topic'), year: get('year'), text: get('question'), options, answer, explanation: get('explanation') })
    }
  })
  return { fatal: null, valid, problems }
}
