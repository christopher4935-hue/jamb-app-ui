import { useState } from 'react'
import { IS_APP } from '../appConfig'
import { getReminder, setReminder } from '../lib/reminder'
import { Button, Card } from './ui'

export default function ReminderCard() {
  const [{ on, time }, setState] = useState(getReminder)
  const [error, setError] = useState('')

  const change = async (next) => {
    setError('')
    try {
      await setReminder(next)
      setState(next)
    } catch (e) {
      setError(e.message || 'Could not set the reminder.')
    }
  }

  return (
    <Card>
      <p className="text-sm font-bold">Daily study reminder</p>
      {!IS_APP ? <p className="text-xs text-muted">Available in the Android app.</p> : (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input type="time" aria-label="Reminder time" className="min-h-11 rounded-lg border border-line bg-card px-3 text-sm" value={time}
              onChange={(e) => e.target.value && (on ? change({ on, time: e.target.value }) : setState({ on, time: e.target.value }))} />
            <Button variant="outline" onClick={() => change({ on: !on, time })}>Turn {on ? 'off' : 'on'}</Button>
          </div>
          <p className="mt-1 text-xs text-muted">{on ? `On, every day at ${time}.` : 'Off.'}</p>
        </>
      )}
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-bad">{error}</p>}
    </Card>
  )
}
