import { BookOpen, Home, BarChart3, Settings, Moon, Sun, PlayCircle } from 'lucide-react'
import { href } from '../lib/router'

const TABS = [
  { to: '/', key: undefined, label: 'Home', Icon: Home },
  { to: '/practice', key: 'practice', label: 'Practice', Icon: BookOpen },
  { to: '/videos', key: 'videos', label: 'Videos', Icon: PlayCircle },
  { to: '/progress', key: 'progress', label: 'Progress', Icon: BarChart3 },
  { to: '/settings', key: 'settings', label: 'Settings', Icon: Settings },
]

export default function Layout({ active, dark, onToggleTheme, children }) {
  return (
    <div className="mx-auto min-h-screen max-w-md">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
        <a href={href('/')} className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-black text-on-brand">J</span>
          <span className="text-sm font-bold">JAMB Prep</span>
        </a>
        <button type="button" onClick={onToggleTheme} className="rounded-lg p-2" aria-label={dark ? 'Use light mode' : 'Use dark mode'}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <main className="space-y-4 px-4 pb-28 pt-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-md grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ to, key, label, Icon }) => (
          <a key={to} href={href(to)} aria-current={active === key ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${active === key ? 'text-brand' : 'text-muted'}`}>
            <Icon size={20} />
            {label}
          </a>
        ))}
      </nav>
    </div>
  )
}
