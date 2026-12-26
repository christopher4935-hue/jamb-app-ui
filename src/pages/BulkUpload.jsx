import { useState } from 'react'
import { newId } from './AdminForms'
import { checkQuestions, COLUMNS, parseCsv } from '../lib/csv'
import { Button, Card } from '../components/ui'

const TEMPLATE = `${COLUMNS.join(',')}\nEnglish,Lexis & Structure,2024,"Choose the word nearest in meaning to RAPID.",Slow,Fast,Quiet,Heavy,B,"Rapid means fast."\n`

export default function BulkUpload({ pack, change }) {
  const [report, setReport] = useState(null)
  const [added, setAdded] = useState(0)

  const add = () => {
    const first = newId()
    const rows = report.valid.map(({ year, ...q }, i) => ({ id: first + i, ...q, ...(year && { year }) }))
    change((p) => ({ questions: [...p.questions, ...rows] }))
    setAdded(rows.length)
    setReport(null)
  }

  const read = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setAdded(0)
    try {
      setReport({ name: file.name, ...checkQuestions(parseCsv(await file.text()), pack.subjects, pack.questions) })
    } catch {
      setReport({ name: file.name, fatal: 'That file could not be read.', valid: [], problems: [] })
    }
  }

  return (
    <>
      <Card className="space-y-3">
        <p className="text-sm">In Excel or Google Sheets, save your questions as <b>CSV UTF-8</b>, with these column names in the first row.</p>
        <p className="break-words font-mono text-xs text-muted">{COLUMNS.join(', ')}</p>
        <a className="inline-block text-sm font-bold text-brand" download="questions-template.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`}>Download template</a>
        <input type="file" accept=".csv,text/csv" onChange={read} aria-label="Choose CSV file" className="block w-full text-sm" />
      </Card>
      {added > 0 && <p role="status" className="text-sm font-semibold text-good">{added} added to your draft. Publish it from the Publish tab.</p>}
      {report && (
        <>
          <Card>
            <p className="text-sm font-bold">{report.name}</p>
            {report.fatal
              ? <p className="text-sm text-bad">{report.fatal}</p>
              : <p className="text-sm text-muted">{report.valid.length} ready, {report.problems.length} with mistakes</p>}
          </Card>
          {report.problems.slice(0, 50).map((p) => (
            <p key={p.row} className="text-sm text-bad">Row {p.row}: {p.issues.join('; ')}</p>
          ))}
          {report.valid.slice(0, 5).map((q, i) => (
            <Card key={i}>
              <p className="text-xs font-semibold text-muted">{q.subject}: {q.topic}</p>
              <p className="text-sm">{q.text}</p>
              <p className="text-xs text-good">Answer: {q.options[q.answer]}</p>
            </Card>
          ))}
          <Button disabled={!report.valid.length} onClick={add}>Add {report.valid.length} to draft</Button>
        </>
      )}
    </>
  )
}
