import { useState } from 'react'
import { IS_APP } from '../appConfig'
import { content, updateContent } from '../data/content'
import BackupCard from '../components/BackupCard'
import FeedbackCard from '../components/FeedbackCard'
import ReminderCard from '../components/ReminderCard'
import { getTextSize, setTextSize, SIZES } from '../lib/prefs'
import { useInstall } from '../lib/pwa'
import { Button, Card, LinkCard, PageTitle } from '../components/ui'

export default function Settings({ subjects, dark, onToggleTheme }) {
  const install = useInstall()
  const [status, setStatus] = useState('')
  const [size, setSize] = useState(getTextSize)
  const check = async () => {
    setStatus('Checking…')
    try {
      const outcome = await updateContent()
      setStatus({ updated: 'New questions downloaded.', current: 'You have the latest questions.', later: 'Finish your unfinished paper first.' }[outcome])
    } catch {
      setStatus('Could not check. Turn on data and try again.')
    }
  }
  return (
    <>
      <PageTitle>Settings</PageTitle>
      <Card className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold">Dark mode</p>
          <p className="text-xs text-muted">{dark ? 'On' : 'Off'}</p>
        </div>
        <Button variant="outline" onClick={onToggleTheme}>Turn {dark ? 'off' : 'on'}</Button>
      </Card>
      <Card>
        <p className="text-sm font-bold">Text size</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map(([key, label]) => (
            <Button key={key} variant={size === key ? 'primary' : 'outline'} aria-pressed={size === key}
              onClick={() => { setTextSize(key); setSize(key) }}>{label}</Button>
          ))}
        </div>
      </Card>
      <ReminderCard />
      <BackupCard />
      <FeedbackCard />
      <Card>
        <p className="text-sm font-bold">Study resources</p>
        <p className="text-xs text-muted">{content().questions.length} questions saved on this device. New ones download when you are online.</p>
        <Button variant="outline" className="mt-3" onClick={check}>Check for new questions</Button>
        {status && <p role="status" className="mt-2 text-xs font-semibold">{status}</p>}
      </Card>
      {!IS_APP && <Card>
        <p className="text-sm font-bold">Add to home screen</p>
        <p className="text-xs text-muted">Opens like an app and works without data. If there is no button, use your browser menu: “Add to Home screen” or, on iPhone, Share then “Add to Home Screen”.</p>
        {install && <Button className="mt-3" onClick={install}>Install app</Button>}
      </Card>}
      <LinkCard to="/subjects" title="Change subjects" detail={subjects.join(', ')} />
      <LinkCard to="/privacy" title="Privacy policy" />
      <LinkCard to="/terms" title="Terms of use" />
    </>
  )
}
