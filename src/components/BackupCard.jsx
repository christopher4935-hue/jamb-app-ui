import { useState } from 'react'
import { makeBackup, readBackup, restoreBackup } from '../data/backup'
import { shareFile } from '../lib/files'
import { Button, Card, Dialog } from './ui'

export default function BackupCard() {
  const [status, setStatus] = useState('')
  const [found, setFound] = useState(null)

  const backUp = async () => {
    const name = `jamb-backup-${new Date().toISOString().slice(0, 10)}.json`
    try {
      const outcome = await shareFile(name, new Blob([makeBackup()], { type: 'application/json' }), 'My JAMB Prep backup')
      setStatus({ shared: 'Backup shared. Keep the file somewhere safe.', saved: `Saved as ${name} in your downloads.`, cancelled: '' }[outcome])
    } catch {
      setStatus('Could not make the backup. Try again.')
    }
  }

  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setStatus('')
    try {
      setFound(readBackup(await file.text()))
    } catch (error) {
      setStatus(error.message)
    }
  }

  const restore = () => {
    try {
      restoreBackup(found)
      window.location.hash = '/'
      window.location.reload()
    } catch (error) {
      setFound(null)
      setStatus(error.message)
    }
  }

  return (
    <Card>
      <p className="text-sm font-bold">Back up and restore</p>
      <p className="text-xs text-muted">Save your progress to a file and open it on another phone. Without a backup, a lost phone means lost progress.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={backUp}>Back up</Button>
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-line px-4 text-sm font-bold">
          Restore
          <input type="file" accept=".json,application/json" onChange={pick} className="sr-only" aria-label="Choose backup file" />
        </label>
      </div>
      {status && <p role="status" className="mt-2 text-xs font-semibold">{status}</p>}
      {found && (
        <Dialog title="Restore this backup?" confirm="Restore" onCancel={() => setFound(null)} onConfirm={restore}>
          {found.results} result{found.results === 1 ? '' : 's'}, made {new Date(found.made).toLocaleDateString()}. Results and saved questions are added to this phone; settings are replaced.
        </Dialog>
      )}
    </Card>
  )
}
