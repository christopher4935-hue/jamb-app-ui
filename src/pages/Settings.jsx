import { useInstall } from '../lib/pwa'
import { Button, Card, LinkCard, PageTitle } from '../components/ui'

export default function Settings({ subjects, dark, onToggleTheme }) {
  const install = useInstall()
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
        <p className="text-sm font-bold">Add to home screen</p>
        <p className="text-xs text-muted">Opens like an app and works without data. If there is no button, use your browser menu: “Add to Home screen” or, on iPhone, Share then “Add to Home Screen”.</p>
        {install && <Button className="mt-3" onClick={install}>Install app</Button>}
      </Card>
      <LinkCard to="/subjects" title="Change subjects" detail={subjects.join(', ')} />
      <LinkCard to="/privacy" title="Privacy policy" />
      <LinkCard to="/terms" title="Terms of use" />
    </>
  )
}
