import { useState } from 'react'
import { createSession, getSession } from '../data'
import { navigate } from './router'
import { Dialog } from '../components/ui'

// Starts a session, asking first if that would discard an unfinished one.
export function useStartSession() {
  const [pending, setPending] = useState(null)
  const [error, setError] = useState('')

  const run = async (options) => {
    setPending(null)
    setError('')
    try {
      await createSession(options)
      navigate('/exam')
    } catch (e) {
      setError(e.message)
    }
  }
  const start = (options) => (getSession() ? setPending(options) : run(options))

  const feedback = (
    <>
      {error && <p role="alert" className="text-sm font-semibold text-bad">{error}</p>}
      {pending && (
        <Dialog title="Start a new one?" confirm="Start new" onCancel={() => setPending(null)} onConfirm={() => run(pending)}>
          Your unfinished session will be discarded.
        </Dialog>
      )}
    </>
  )
  return [start, feedback]
}
