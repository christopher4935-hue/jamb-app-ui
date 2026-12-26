import { lazy, Suspense, useEffect, useState } from 'react'
import { IS_APP } from './appConfig'
import { openContent, updateContent, useContentVersion } from './data/content'
import Download from './pages/Download'
import Layout from './components/Layout'
import { Empty, ErrorBoundary, Loading } from './components/States'
import { load, save } from './lib/storage'
import { navigate, useRoute } from './lib/router'
import { useTheme } from './lib/theme'
import Home from './pages/Home'
import Practice from './pages/Practice'
import Questions from './pages/Questions'
import { useOnline } from './lib/pwa'
import Exam from './pages/Exam'
import Results from './pages/Results'
import Progress from './pages/Progress'
import Settings from './pages/Settings'
import Legal from './pages/Legal'
import Videos from './pages/Videos'
import Leaderboard from './pages/Leaderboard'
import { School, Teacher } from './pages/School'
import SubjectPicker from './pages/SubjectPicker'

// Students never download the admin code.
// The Android app leaves it out altogether.
const Admin = import.meta.env.MODE === 'app' ? null : lazy(() => import('./pages/Admin'))
const SUBJECTS_KEY = 'jamb_subjects'

export default function App() {
  const [page, param] = useRoute()
  const [dark, toggleTheme] = useTheme()
  const online = useOnline()
  const [subjects, setSubjects] = useState(() => load(SUBJECTS_KEY, null))

  const version = useContentVersion()
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    openContent().finally(() => setOpened(true))
  }, [])

  const ready = version !== null
  useEffect(() => {
    if (!ready) return
    const check = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) updateContent().catch(() => {})
    }
    check()
    window.addEventListener('online', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('online', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [ready, page])

  const saveSubjects = (next) => {
    save(SUBJECTS_KEY, next)
    setSubjects(next)
    navigate('/', { replace: true })
  }

  if (page === 'admin' && !IS_APP) {
    return (
      <ErrorBoundary key="admin">
        <Suspense fallback={<div className="p-4"><Loading /></div>}><Admin tab={param} /></Suspense>
      </ErrorBoundary>
    )
  }
  const needsContent = page !== 'privacy' && page !== 'terms'
  if (needsContent && !opened) return <div className="mx-auto max-w-md p-4"><Loading /></div>
  if (needsContent && !ready) return <Download />
  if (!subjects && needsContent) {
    return <div className="mx-auto max-w-md p-4"><SubjectPicker welcome onSave={saveSubjects} /></div>
  }
  if (page === 'exam') return <ErrorBoundary key="exam"><Exam /></ErrorBoundary>

  const screens = {
    practice: <Practice subjects={subjects} />,
    questions: <Questions key="all" />,
    saved: <Questions key="saved" savedOnly />,
    progress: <Progress />,
    results: <Results key={param} id={param} />,
    settings: <Settings subjects={subjects} dark={dark} onToggleTheme={toggleTheme} />,
    subjects: <SubjectPicker initial={subjects} onSave={saveSubjects} />,
    videos: <Videos subjects={subjects} />,
    leaderboard: <Leaderboard />,
    school: <School />,
    teacher: <Teacher />,
    privacy: <Legal doc="privacy" />,
    terms: <Legal doc="terms" />,
  }
  const screen = page === undefined ? <Home subjects={subjects} /> : screens[page] ?? <Empty>Page not found.</Empty>
  const tab = ['leaderboard', 'school', 'teacher'].includes(page) ? undefined : ['questions', 'saved'].includes(page) ? 'practice' : page === 'results' ? 'progress' : ['subjects', 'privacy', 'terms'].includes(page) ? 'settings' : page

  return (
    <Layout active={tab} dark={dark} onToggleTheme={toggleTheme}>
      {!online && <p role="status" className="rounded-xl border border-accent px-3 py-2 text-xs font-semibold">You are offline. You can keep studying.</p>}
      <ErrorBoundary key={`${page ?? 'home'}:${version}`}>{screen}</ErrorBoundary>
    </Layout>
  )
}
