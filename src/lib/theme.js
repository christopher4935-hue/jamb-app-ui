import { useEffect, useState } from 'react'
import { load, save } from './storage'

const KEY = 'jamb_theme'
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

export function useTheme() {
  const [dark, setDark] = useState(() => load(KEY, null) ?? systemDark())
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  const toggle = () => setDark((d) => {
    save(KEY, !d)
    return !d
  })
  return [dark, toggle]
}
